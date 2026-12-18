import { recordDiff, type CurrentData } from '../utils/backup';

export function RecordDiff({from, to, destination}: {from: CurrentData; to: CurrentData; destination: string}) {
  const changes = recordDiff(from, to);
  return <div className="record-diff">
    {changes.length ? changes.map(({title, names}) => names.length <= 2 ?
      <div key={title}><b>{destination}에서 {title}</b> {names.join(', ')}</div> :
      <details key={title} open={title === '사라짐'}>
        <summary>{destination}에서 {title} · {names.length}개</summary>
        <ul>{names.map((name, index) => <li key={index}>{name}</li>)}</ul>
      </details>) : <p>소비와 사용·결제 내역은 같아요.</p>}
  </div>;
}
