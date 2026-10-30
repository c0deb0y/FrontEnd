import { useState } from 'react'
import { Button } from 'primereact/button'
import { ButtonGroup } from 'primereact/buttongroup'
import { Card } from 'primereact/card'
import './App.css'

function App() {
  const [count, setCount] = useState(10)

  return (
    <main className="counter-page">
      <Card className="counter-card">
        <h1>Counter</h1>
        <p>One click, one more.</p>
        <output className="counter-value" aria-live="polite" aria-label="Current count">
          {count}
        </output>
        <ButtonGroup
          unstyled
          pt={{
            root: {
              'aria-label': 'Counter controls',
              style: {
                display: 'inline-flex',
                alignItems: 'center',
                gap: '1rem',
              },
            },
          }}
        >
          <Button
            icon="pi pi-plus"
            rounded
            aria-label="Increment counter"
            onClick={() => setCount((current) => current + 1)}
          />
          <Button
            icon="pi pi-minus"
            rounded
            aria-label="Decrement counter"
            onClick={() => setCount((current) => current - 1)}
          />
        </ButtonGroup>
      </Card>
    </main>
  )
}

export default App
