import { Route, Switch } from 'wouter'
import { HomePage } from './features/days/HomePage'
import { DayLedgerPage } from './features/expenses/DayLedgerPage'

export function App() {
  return (
    <Switch>
      <Route path="/" component={HomePage} />
      <Route path="/day/:id" component={DayLedgerPage} />
      <Route component={HomePage} />
    </Switch>
  )
}
