import s from "../home/service-scenes.module.css";

export function EvaluationScene() {
  return (
    <div className={s.paper}>
      <small>Verifier report / SQLGlot</small>
      <div className={s.row}>
        Window partitions <b>✓ Pass</b>
      </div>
      <div className={s.row}>
        Tied values <b>✓ Pass</b>
      </div>
      <div className={s.row}>
        Joined rows <b className={s.alert}>× Fail</b>
      </div>
    </div>
  );
}

export function EnterpriseScene() {
  return (
    <div className={s.route}>
      <div className={s.pair}>
        <span>Invoice</span>
        <span>Purchase order</span>
      </div>
      <div className={s.stem} />
      <div className={s.paper}>
        <small>Amount mismatch</small>Send to human review
      </div>
    </div>
  );
}

export function TrainingScene() {
  return (
    <div className={s.stack}>
      <div className={s.paper}>
        <small>Agent attempt</small>Join rows by position
      </div>
      <div className={s.paper}>
        <small>Expert correction</small>Preserve the row key
      </div>
    </div>
  );
}

export function MonitoringScene() {
  return (
    <table className={s.matrix}>
      <caption>Release comparison</caption>
      <thead>
        <tr>
          <th scope="col">Check</th>
          <th scope="col">v1</th>
          <th scope="col">v2</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">Tool selection</th>
          <td>Pass</td>
          <td>Pass</td>
        </tr>
        <tr>
          <th scope="row">Retry behavior</th>
          <td>Pass</td>
          <td className={s.alert}>Fail</td>
        </tr>
      </tbody>
    </table>
  );
}
