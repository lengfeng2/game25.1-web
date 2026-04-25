<template>
  <div class="track-select-view">
    <h1 class="title">选择赛道</h1>
    
    <div class="track-grid">
      <div
        v-for="track in tracks"
        :key="track.id"
        class="track-card"
        :class="{ selected: selectedTrack?.id === track.id }"
        @click="selectTrack(track.id)"
      >
        <div class="track-preview" :style="{ backgroundColor: track.color }">
          <div class="track-icon">🛤️</div>
          <div class="difficulty-badge" :class="`difficulty-${track.difficulty}`">
            {{ getDifficultyText(track.difficulty) }}
          </div>
        </div>
        <div class="track-info">
          <h3 class="track-name">{{ track.name }}</h3>
          <div class="track-details">
            <div class="detail">
              <span class="detail-icon">🔄</span>
              <span class="detail-text">{{ track.laps }} 圈</span>
            </div>
            <div class="detail">
              <span class="detail-icon">⭐</span>
              <span class="detail-text">
                <span v-for="i in track.difficulty" :key="i">★</span>
                <span v-for="i in (3 - track.difficulty)" :key="`empty-${i}`">☆</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <div class="button-container">
      <button class="back-button" @click="goBack">← 返回</button>
      <button class="start-button" @click="startGame" :disabled="!selectedTrack">
        开始比赛 🏁
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useGameStore } from '@/stores/game'
import type { Track } from '@/stores/game'

const router = useRouter()
const gameStore = useGameStore()

const { tracks, selectedTrack } = storeToRefs(gameStore)

const getDifficultyText = (difficulty: number): string => {
  const texts = ['简单', '普通', '困难']
  return texts[difficulty - 1] || '未知'
}

const selectTrack = (trackId: string) => {
  gameStore.setSelectedTrack(trackId)
}

const goBack = () => {
  router.push('/select')
}

const startGame = () => {
  if (selectedTrack.value) {
    router.push('/game')
  }
}
</script>

<style scoped>
.track-select-view {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
  padding: 2rem;
  display: flex;
  flex-direction: column;
}

.title {
  text-align: center;
  color: white;
  font-size: 2.5rem;
  margin-bottom: 2rem;
  text-shadow: 0 4px 20px rgba(255, 255, 255, 0.2);
}

.track-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 2rem;
  max-width: 1000px;
  margin: 0 auto;
  flex: 1;
  align-content: center;
}

.track-card {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 20px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 3px solid transparent;
}

.track-card:hover {
  transform: translateY(-10px);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
}

.track-card.selected {
  border-color: #f093fb;
  box-shadow: 0 0 30px rgba(240, 147, 251, 0.4);
}

.track-preview {
  height: 160px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  background-size: cover;
  background-position: center;
}

.track-icon {
  font-size: 4rem;
  opacity: 0.8;
}

.difficulty-badge {
  position: absolute;
  top: 10px;
  right: 10px;
  padding: 0.3rem 0.8rem;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: bold;
  color: white;
}

.difficulty-1 {
  background: linear-gradient(135deg, #56ab2f 0%, #a8e063 100%);
}

.difficulty-2 {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.difficulty-3 {
  background: linear-gradient(135deg, #c31432 0%, #240b36 100%);
}

.track-info {
  padding: 1.2rem;
}

.track-name {
  color: white;
  font-size: 1.3rem;
  margin-bottom: 0.8rem;
  text-align: center;
}

.track-details {
  display: flex;
  justify-content: space-around;
}

.detail {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: rgba(255, 255, 255, 0.8);
}

.detail-icon {
  font-size: 1.2rem;
}

.detail-text {
  font-size: 0.95rem;
}

.button-container {
  display: flex;
  justify-content: center;
  gap: 2rem;
  margin-top: 2rem;
}

.back-button, .start-button {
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

.start-button {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  border: none;
  color: white;
  box-shadow: 0 10px 30px rgba(240, 147, 251, 0.4);
}

.start-button:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 15px 40px rgba(240, 147, 251, 0.5);
}

.start-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

@media (max-width: 768px) {
  .track-grid {
    grid-template-columns: 1fr;
    gap: 1rem;
  }
  
  .track-preview {
    height: 120px;
  }
}
</style>
