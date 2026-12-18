import test from 'node:test';
import assert from 'node:assert/strict';
import { cloudFile, seal, unseal } from '../src/utils/cloud.ts';
import { validateAndParseBackup } from '../src/utils/backup.ts';

const day = '2025-05-12';
const item = {id:'a',name:'커피머신',category:'item',purchasePrice:300000,
  purchaseDate:day,usageMethod:'usage',usageUnit:'회',targetUnitCost:2000,
  createdAt:day,updatedAt:day,status:'active',photo:'data:image/jpeg;base64,/9j/AA=='};
const backup = JSON.stringify({items:[item], usageRecords:[]});
const password = crypto.randomUUID();

test('제품 사진은 크기가 제한된 JPEG 데이터만 허용한다', () => {
  for (const photo of ['https://example.org', 'data:image/svg+xml,x', item.photo + 'A'.repeat(48000),42]) {
    assert.equal(validateAndParseBackup(JSON.stringify({items:[{...item,photo}],usageRecords:[]})).success,false);
  }
});

test('백업마다 다른 암호문을 만들고 다른 암호, 변조, 평문을 거절한다',async () => {
  const body = await seal(backup,password);
  assert.notEqual(body,await seal(backup,password));
  assert.deepEqual((await unseal(body,password)).items,[item]);
  await assert.rejects(unseal(body,crypto.randomUUID()));
  await assert.rejects(unseal(body.slice(0,80)+(body[80]==='A'?'B':'A')+body.slice(81),password));
  await assert.rejects(unseal(backup,password));
});

test('HTTPS 외의 주소와 인증 정보가 포함된 주소는 요청 전에 거부한다', () => {
  for (const url of ['http://example.org','https://user@example.org','https://example.org/?q=a']) {
    assert.throws(() => cloudFile(url,'member',password));
  }
});

test('신규 생성은 기존 파일을 보호하고 버전 충돌 시 재시도하지 않는다',async t => {
  const file = cloudFile('https://example.org/data/','user',crypto.randomUUID());
  const mock = t.mock.method(globalThis,'fetch', async (url,init) => {
    assert.equal(url.pathname,'/data/valumin.vault');
    assert.equal(init.redirect,'error');
    assert.equal(init.credentials,'omit');
    if (init.method==='GET') return new Response(null,{status:404});
    assert.ok(!init.body.includes(item.name));
    if (init.headers.has('If-Match')) {
      assert.equal(init.headers.get('If-Match'),'"v1"');
      return new Response(null,{status:412});
    }
    assert.equal(init.headers.get('If-None-Match'),'*');
    return new Response(null,{status:201});
  });
  assert.equal(await file.read(password),null);
  await file.write(backup,password,null);
  await assert.rejects(file.write(backup,password,''),/버전/);
  await assert.rejects(file.write(backup,password,'"v1"'),/다른 기기/);
  assert.equal(mock.mock.callCount(),3);
});
