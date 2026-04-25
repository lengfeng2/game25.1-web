<template>
  <div class="start-view">
    <div class="background">
      <div class="star" v-for="i in 50" :key="i" :style="getStarStyle(i)"></div>
    </div>
    
    <div class="content">
      <div class="title-container">
        <h1 class="title">🏎️ 泡泡堂卡丁车</h1>
        <p class="subtitle">双人同屏竞速</p>
      </div>
      
      <div class="button-container">
        <button class="start-button" @click="startGame">
          <span>开始游戏</span>
          <span class="icon">▶</span>
        </button>
      </div>
      
      <div class="controls-info">
        <h3>操作说明</h3>
        <div class="players-controls">
          <div class="player-controls">
            <h4>玩家1 (红)</h4>
            <div class="control-grid">
              <div class="control-item">
                <kbd>W</kbd>
                <span>加速</span>
              </div>
              <div class="control-item">
                <kbd>S</kbd>
                <span>刹车</span>
              </div>
              <div class="control-item">
                <kbd>A</kbd>
                <span>左转</span>
              </div>
              <div class="control-item">
                <kbd>D</kbd>
                <span>右转</span>
              </div>
              <div class="control-item">
                <kbd>Shift</kbd>
                <span>漂移</span>
              </div>
              <div class="control-item">
                <kbd>空格</kbd>
                <span>道具</span>
              </div>
            </div>
          </div>
          
          <div class="vs">VS</div>
          
          <div class="player-controls">
            <h4>玩家2 (蓝)</h4>
            <div class="control-grid">
              <div class="control-item">
                <kbd>↑</kbd>
                <span>加速</span>
              </div>
              <div class="control-item">
                <kbd>↓</kbd>
                <span>刹车</span>
              </div>
              <div class="control-item">
                <kbd>←</kbd>
                <span>左转</span>
              </div>
              <div class="control-item">
                <kbd>→</kbd>
                <span>右转</span>
              </div>
              <div class="control-item">
                <kbd>RShift</kbd>
                <span>漂移</span>
              </div>
              <div class="control-item">
                <kbd>Enter</kbd>
                <span>道具</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useGameStore } from '@/stores/game'

const router = useRouter()
const gameStore = useGameStore()

const startGame = () => {
  gameStore.resetGame()
  router.push('/select')
}

const getStarStyle = (index: number) => {
  const size = Math.random() * 3 + 1
  return {
    left: `${Math.random() * 100}%`,
    top: `${Math.random() * 100}%`,
    width: `${size}px`,
    height: `${size}px`,
    animationDelay: `${Math.random() * 3}s`
  }
}
</script>

<style scoped>
.start-view {
  width: 100%;
  height: 100%;
  position: relative;
  overflow: hidden;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.background {
  position: absolute;
  inset: 0;
  overflow: hidden;
}

.star {
  position: absolute;
  background: white;
  border-radius: 50%;
  animation: twinkle 2s infinite;
}

@keyframes twinkle {
  0%, 100% { opacity: 0.3; }
  50% { opacity: 1; }
}

.content {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  padding: 2rem;
}

.title-container {
  text-align: center;
  margin-bottom: 3rem;
}

.title {
  font-size: 4rem;
  color: white;
  text-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
  margin: 0;
  animation: bounce 1s infinite;
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}

.subtitle {
  font-size: 1.5rem;
  color: rgba(255, 255, 255, 0.9);
  margin-top: 1rem;
  font-weight: 300;
}

.button-container {
  margin-bottom: 3rem;
}

.start-button {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  border: none;
  padding: 1.5rem 4rem;
  font-size: 1.5rem;
  color: white;
  border-radius: 50px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 1rem;
  box-shadow: 0 10px 40px rgba(240, 147, 251, 0.4);
  transition: all 0.3s ease;
}

.start-button:hover {
  transform: scale(1.05);
  box-shadow: 0 15px 50px rgba(240, 147, 251, 0.6);
}

.start-button:active {
  transform: scale(0.98);
}

.icon {
  font-size: 2rem;
}

.controls-info {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  padding: 2rem;
  max-width: 800px;
  width: 100%;
}

.controls-info h3 {
  text-align: center;
  color: white;
  font-size: 1.3rem;
  margin-bottom: 1.5rem;
}

.players-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 2rem;
}

.player-controls {
  flex: 1;
}

.player-controls h4 {
  color: white;
  text-align: center;
  margin-bottom: 1rem;
  font-size: 1.1rem;
}

.control-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.8rem;
}

.control-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.3rem;
}

kbd {
  background: rgba(255, 255, 255, 0.9);
  color: #333;
  padding: 0.4rem 0.8rem;
  border-radius: 6px;
  font-family: monospace;
  font-size: 0.9rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  min-width: 50px;
  text-align: center;
}

.control-item span {
  color: rgba(255, 255, 255, 0.8);
  font-size: 0.8rem;
}

.vs {
  font-size: 2rem;
  font-weight: bold;
  color: rgba(255, 255, 255, 0.5);
}

@media (max-width: 768px) {
  .title {
    font-size: 2.5rem;
  }
  
  .players-controls {
    flex-direction: column;
  }
  
  .vs {
    display: none;
  }
}
</style>
