import { renderToString } from 'react-dom/server'
import App from './App'

// The first screen is real HTML, so it can paint before application JavaScript.
export function render() {
  return renderToString(<App />)
}
