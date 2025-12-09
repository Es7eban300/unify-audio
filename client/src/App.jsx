import { useState } from 'react'
import Dashboard from './components/Dashboard'

function App() {
  return (
    <div className="min-h-screen bg-background font-sans antialiased">
      <div className="container mx-auto py-10">
        <h1 className="text-4xl font-bold mb-8 text-primary">Unify Audio</h1>
        <Dashboard />
      </div>
    </div>
  )
}

export default App
