import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import TopicFeed from './components/TopicFeed'
import TopicDetail from './components/TopicDetail'
import Auth from './components/Auth'
import CreateTopic from './components/CreateTopic'

export default function App() {
  return (
    <BrowserRouter>
      {/* Global styling wrapper for the dark theme */}
      <div className="min-h-screen bg-slate-950 text-slate-200 selection:bg-emerald-500/30">
        <Navbar />
        
        <main className="mx-auto max-w-3xl px-6 pb-12">
          <Routes>
            <Route path="/create" element={<CreateTopic />} />
            <Route path="/" element={<TopicFeed />} />
            <Route path="/topics/:id" element={<TopicDetail />} />
            <Route path="/auth" element={<Auth />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}