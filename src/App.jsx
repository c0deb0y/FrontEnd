import { useState } from 'react'
import { Button } from 'primereact/button'
import { Card } from 'primereact/card'
import './App.css'

function App() {
  const [count, setCount] = useState(0)

  return (
    <main className="counter-page">
      <Card className="counter-card">
        <h1>Counter</h1>
        <p>One click, one more.</p>
        <output className="counter-value" aria-live="polite" aria-label="Current count">
          {count}
        </output>
        <Button
          icon="pi pi-plus"
          rounded
          aria-label="Increment counter"
          onClick={() => setCount((current) => current + 1)}
        />
      </Card>
    </main>
  )
}

export default App
