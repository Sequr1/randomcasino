import { useState, useRef, useEffect } from 'react'

interface Task {
  id: string
  text: string
  color: string
}

const colors = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', 
  '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F',
  '#BB8FCE', '#85C1E9', '#F8B500', '#00CED1'
]

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([
    { id: '1', text: 'Прочитать книгу', color: colors[0] },
    { id: '2', text: 'Сделать зарядку', color: colors[1] },
    { id: '3', text: 'Выучить новые слова', color: colors[2] },
    { id: '4', text: 'Убрать комнату', color: colors[3] },
  ])
  const [newTask, setNewTask] = useState('')
  const [isSpinning, setIsSpinning] = useState(false)
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [showResult, setShowResult] = useState(false)
  const [rotation, setRotation] = useState(0)
  
  const wheelRef = useRef<HTMLDivElement>(null)

  const addTask = () => {
    if (newTask.trim()) {
      const task: Task = {
        id: Date.now().toString(),
        text: newTask.trim(),
        color: colors[tasks.length % colors.length]
      }
      setTasks([...tasks, task])
      setNewTask('')
    }
  }

  const removeTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id))
  }

  const spinWheel = () => {
    if (tasks.length === 0 || isSpinning) return
    
    setIsSpinning(true)
    setShowResult(false)
    setSelectedTask(null)
    
    const taskIndex = Math.floor(Math.random() * tasks.length)
    const segmentAngle = 360 / tasks.length
    const targetAngle = taskIndex * segmentAngle
    const spins = 5 + Math.random() * 3 // 5-8 полных оборотов
    const totalRotation = spins * 360 + (360 - targetAngle) - segmentAngle / 2
    
    setRotation(prev => prev + totalRotation)
    
    setTimeout(() => {
      setSelectedTask(tasks[taskIndex])
      setIsSpinning(false)
      setShowResult(true)
    }, 4000)
  }

  const getGradient = () => {
    if (tasks.length === 0) return 'conic-gradient(#ccc 0% 100%)'
    
    let gradient = 'conic-gradient('
    tasks.forEach((task, index) => {
      const start = (index / tasks.length) * 100
      const end = ((index + 1) / tasks.length) * 100
      gradient += `${task.color} ${start}% ${end}%, `
    })
    return gradient.slice(0, -2) + ')'
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 flex flex-col items-center py-6 px-4">
      <h1 className="text-3xl md:text-4xl font-bold text-white mb-2 text-center">
        🎰 Рандомайзер Дел
      </h1>
      <p className="text-purple-300 mb-6 text-center">Добавь дела и крутити рулетку!</p>
      
      <div className="flex flex-col lg:flex-row gap-8 w-full max-w-6xl items-start">
        {/* Roulette Wheel */}
        <div className="flex-1 flex flex-col items-center">
          <div className="relative w-72 h-72 md:w-80 md:h-80 lg:w-96 lg:h-96">
            {/* Pointer */}
            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-4 z-10">
              <div className="w-0 h-0 border-l-[20px] border-r-[20px] border-t-[35px] border-l-transparent border-r-transparent border-t-yellow-400 drop-shadow-lg"></div>
            </div>
            
            {/* Wheel */}
            <div
              ref={wheelRef}
              className="w-full h-full rounded-full shadow-2xl border-8 border-yellow-400 transition-transform duration-[4000ms] ease-out"
              style={{
                background: getGradient(),
                transform: `rotate(${rotation}deg)`,
              }}
            >
              {/* Labels */}
              {tasks.length > 0 && tasks.map((task, index) => {
                const angle = (index / tasks.length) * 360 + (360 / tasks.length) / 2
                const radius = 45 // %
                return (
                  <div
                    key={task.id}
                    className="absolute inset-0 flex items-center justify-center"
                    style={{
                      transform: `rotate(${angle}deg)`,
                    }}
                  >
                    <div 
                      className="absolute font-bold text-white text-shadow"
                      style={{
                        top: '50%',
                        left: '50%',
                        transform: `translate(-50%, -50%) rotate(${180 - angle}deg) translateY(-${radius}%)`,
                        fontSize: tasks.length > 8 ? '10px' : tasks.length > 5 ? '12px' : '14px',
                        maxWidth: '60%',
                        textAlign: 'center',
                        textShadow: '1px 1px 2px rgba(0,0,0,0.8)',
                      }}
                    >
                      {task.text.slice(0, 15)}{task.text.length > 15 ? '...' : ''}
                    </div>
                  </div>
                )
              })}
            </div>
            
            {/* Center circle */}
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-16 h-16 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full shadow-xl flex items-center justify-center border-4 border-white">
              <span className="text-2xl">🎯</span>
            </div>
          </div>
          
          {/* Spin Button */}
          <button
            onClick={spinWheel}
            disabled={tasks.length === 0 || isSpinning}
            className="mt-8 px-12 py-4 bg-gradient-to-r from-yellow-400 to-orange-500 text-white font-bold text-xl rounded-full shadow-lg transform transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
          >
            {isSpinning ? '🔄 Крутим...' : '🎲 КРУТИТЬ!'}
          </button>
          
          {/* Result */}
          {showResult && selectedTask && (
            <div className="mt-8 p-6 bg-white/20 backdrop-blur-sm rounded-2xl text-center animate-bounce">
              <p className="text-purple-200 text-lg mb-2">🎉 Ваше дело на сегодня:</p>
              <p 
                className="text-2xl md:text-3xl font-bold text-white"
                style={{ color: selectedTask.color }}
              >
                {selectedTask.text}
              </p>
            </div>
          )}
        </div>
        
        {/* Task List */}
        <div className="w-full lg:w-80 bg-white/10 backdrop-blur-sm rounded-2xl p-6">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <span>📋</span> Список дел
          </h2>
          
          {/* Add Task */}
          <div className="flex gap-2 mb-4">
            <input
              type="text"
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addTask()}
              placeholder="Новое дело..."
              className="flex-1 px-4 py-2 rounded-lg bg-white/20 text-white placeholder-white/50 border border-white/30 focus:outline-none focus:border-yellow-400"
            />
            <button
              onClick={addTask}
              className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-bold"
            >
              +
            </button>
          </div>
          
          {/* Tasks */}
          <div className="space-y-2 max-h-[400px] overflow-y-auto">
            {tasks.length === 0 ? (
              <p className="text-white/50 text-center py-8">
                Добавьте первое дело! 📝
              </p>
            ) : (
              tasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center gap-2 p-3 rounded-lg bg-white/20 group hover:bg-white/30 transition-all"
                >
                  <div 
                    className="w-4 h-4 rounded-full flex-shrink-0"
                    style={{ backgroundColor: task.color }}
                  />
                  <span className="flex-1 text-white truncate">{task.text}</span>
                  <button
                    onClick={() => removeTask(task.id)}
                    className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-300 transition-all font-bold px-2"
                  >
                    ✕
                  </button>
                </div>
              ))
            )}
          </div>
          
          {/* Task count */}
          {tasks.length > 0 && (
            <p className="mt-4 text-center text-purple-300 text-sm">
              Всего дел: {tasks.length}
            </p>
          )}
        </div>
      </div>
      
      {/* decoration */}
      <div className="fixed bottom-4 left-4 text-4xl opacity-30">🍀</div>
      <div className="fixed bottom-4 right-4 text-4xl opacity-30">⭐</div>
      <div className="fixed top-20 left-4 text-3xl opacity-20">💎</div>
      <div className="fixed top-20 right-4 text-3xl opacity-20">🎪</div>
    </div>
  )
}