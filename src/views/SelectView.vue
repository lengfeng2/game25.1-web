<template>
  <div class="select-view">
    <h1 class="title">选择角色与卡丁车</h1>
    
    <div class="selection-container">
      <div class="player-section" :style="{ borderColor: player1.color }">
        <h2 class="player-title">玩家 1</h2>
        
        <div class="selection-type">
          <h3>选择角色</h3>
          <div class="character-grid">
            <div
              v-for="char in characters"
              :key="char.id"
              class="character-card"
              :class="{ selected: player1.character === char.id }"
              @click="selectCharacter(1, char.id)"
            >
              <div class="avatar">{{ char.avatar }}</div>
              <div class="name">{{ char.name }}</div>
            </div>
          </div>
        </div>
        
        <div class="selection-type">
          <h3>选择卡丁车</h3>
          <div class="kart-grid">
            <div
              v-for="kart in karts"
              :key="kart.id"
              class="kart-card"
              :class="{ selected: player1.kart === kart.id }"
              @click="selectKart(1, kart.id)"
            >
              <div class="kart-preview" :style="{ backgroundColor: kart.color }">
                <span class="kart-icon">🏎️</span>
              </div>
              <div class="kart-name">{{ kart.name }}</div>
              <div class="kart-stats">
                <div class="stat">
                  <span class="stat-label">速度</span>
                  <div class="stat-bar">
                    <div class="stat-fill" :style="{ width: (kart.maxSpeed / 10) * 100 + '%' }"></div>
                  </div>
                </div>
                <div class="stat">
                  <span class="stat-label">加速</span>
                  <div class="stat-bar">
                    <div class="stat-fill" :style="{ width: (kart.acceleration / 8) * 100 + '%' }"></div>
                  </div>
                </div>
                <div class="stat">
                  <span class="stat-label">操控</span>
                  <div class="stat-bar">
                    <div class="stat-fill" :style="{ width: (kart.handling / 8) * 100 + '%' }"></div>
                  </div>
                </div>
                <div class="stat">
                  <span class="stat-label">漂移</span>
                  <div class="stat-bar">
                    <div class="stat-fill" :style="{ width: (kart.driftBonus / 1.5) * 100 + '%' }"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="vs-section">
        <div class="vs-text">VS</div>
      </div>
      
      <div class="player-section" :style="{ borderColor: player2.color }">
        <h2 class="player-title">玩家 2</h2>
        
        <div class="selection-type">
          <h3>选择角色</h3>
          <div class="character-grid">
            <div
              v-for="char in characters"
              :key="char.id"
              class="character-card"
              :class="{ selected: player2.character === char.id }"
              @click="selectCharacter(2, char.id)"
            >
              <div class="avatar">{{ char.avatar }}</div>
              <div class="name">{{ char.name }}</div>
            </div>
          </div>
        </div>
        
        <div class="selection-type">
          <h3>选择卡丁车</h3>
          <div class="kart-grid">
            <div
              v-for="kart in karts"
              :key="kart.id"
              class="kart-card"
              :class="{ selected: player2.kart === kart.id }"
              @click="selectKart(2, kart.id)"
            >
              <div class="kart-preview" :style="{ backgroundColor: kart.color }">
                <span class="kart-icon">🏎️</span>
              </div>
              <div class="kart-name">{{ kart.name }}</div>
              <div class="kart-stats">
                <div class="stat">
                  <span class="stat-label">速度</span>
                  <div class="stat-bar">
                    <div class="stat-fill" :style="{ width: (kart.maxSpeed / 10) * 100 + '%' }"></div>
                  </div>
                </div>
                <div class="stat">
                  <span class="stat-label">加速</span>
                  <div class="stat-bar">
                    <div class="stat-fill" :style="{ width: (kart.acceleration / 8) * 100 + '%' }"></div>
                  </div>
                </div>
                <div class="stat">
                  <span class="stat-label">操控</span>
                  <div class="stat-bar">
                    <div class="stat-fill" :style="{ width: (kart.handling / 8) * 100 + '%' }"></div>
                  </div>
                </div>
                <div class="stat">
                  <span class="stat-label">漂移</span>
                  <div class="stat-bar">
                    <div class="stat-fill" :style="{ width: (kart.driftBonus / 1.5) * 100 + '%' }"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <div class="button-container">
      <button class="back-button" @click="goBack">返回</button>
      <button class="next-button" @click="goNext">选择赛道 →</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useGameStore } from '@/stores/game'

const router = useRouter()
const gameStore = useGameStore()

const { player1, player2, karts, characters } = storeToRefs(gameStore)

const selectCharacter = (playerId: number, characterId: string) => {
  gameStore.setPlayerCharacter(playerId, characterId)
}

const selectKart = (playerId: number, kartId: string) => {
  gameStore.setPlayerKart(playerId, kartId)
}

const goBack = () => {
  router.push('/')
}

const goNext = () => {
  router.push('/track')
}
</script>

<style scoped>
.select-view {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
  padding: 2rem;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
}

.title {
  text-align: center;
  color: white;
  font-size: 2.5rem;
  margin-bottom: 2rem;
  text-shadow: 0 4px 20px rgba(255, 255, 255, 0.2);
}

.selection-container {
  display: flex;
  gap: 2rem;
  justify-content: center;
  align-items: flex-start;
  flex: 1;
  min-height: 0;
}

.player-section {
  flex: 1;
  max-width: 400px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 20px;
  padding: 1.5rem;
  border: 3px solid transparent;
  transition: border-color 0.3s ease;
}

.player-title {
  text-align: center;
  color: white;
  font-size: 1.5rem;
  margin-bottom: 1.5rem;
}

.selection-type {
  margin-bottom: 2rem;
}

.selection-type h3 {
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 1rem;
  font-size: 1.1rem;
}

.character-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0.8rem;
}

.character-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0.8rem;
  background: rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 2px solid transparent;
}

.character-card:hover {
  background: rgba(255, 255, 255, 0.15);
  transform: translateY(-3px);
}

.character-card.selected {
  border-color: #f093fb;
  background: rgba(240, 147, 251, 0.2);
  box-shadow: 0 0 20px rgba(240, 147, 251, 0.3);
}

.avatar {
  font-size: 2.5rem;
  margin-bottom: 0.5rem;
}

.name {
  color: white;
  font-size: 0.85rem;
}

.kart-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

.kart-card {
  display: flex;
  flex-direction: column;
  padding: 1rem;
  background: rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 2px solid transparent;
}

.kart-card:hover {
  background: rgba(255, 255, 255, 0.15);
  transform: translateY(-3px);
}

.kart-card.selected {
  border-color: #f093fb;
  background: rgba(240, 147, 251, 0.15);
  box-shadow: 0 0 20px rgba(240, 147, 251, 0.3);
}

.kart-preview {
  width: 100%;
  height: 60px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 0.8rem;
}

.kart-icon {
  font-size: 2rem;
}

.kart-name {
  color: white;
  font-size: 0.95rem;
  font-weight: bold;
  margin-bottom: 0.8rem;
  text-align: center;
}

.kart-stats {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.stat {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.stat-label {
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.75rem;
  width: 35px;
}

.stat-bar {
  flex: 1;
  height: 8px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 4px;
  overflow: hidden;
}

.stat-fill {
  height: 100%;
  background: linear-gradient(90deg, #f093fb, #f5576c);
  border-radius: 4px;
  transition: width 0.3s ease;
}

.vs-section {
  display: flex;
  align-items: center;
  justify-content: center;
}

.vs-text {
  font-size: 3rem;
  font-weight: bold;
  color: rgba(255, 255, 255, 0.3);
  text-shadow: 0 0 20px rgba(255, 255, 255, 0.2);
}

.button-container {
  display: flex;
  justify-content: center;
  gap: 2rem;
  margin-top: 2rem;
}

.back-button, .next-button {
  padding: 1rem 2.5rem;
  font-size: 1.1rem;
  border-radius: 50px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-weight: 600;
}

.back-button {
  background: rgba(255, 255, 255, 0.1);
  border: 2px solid rgba(255, 255, 255, 0.3);
  color: white;
}

.back-button:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: translateY(-2px);
}

.next-button {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  border: none;
  color: white;
  box-shadow: 0 10px 30px rgba(240, 147, 251, 0.4);
}

.next-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 15px 40px rgba(240, 147, 251, 0.5);
}

@media (max-width: 900px) {
  .selection-container {
    flex-direction: column;
    align-items: center;
  }
  
  .vs-section {
    margin: 1rem 0;
  }
  
  .player-section {
    max-width: 100%;
    width: 100%;
  }
}
</style>
