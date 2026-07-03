<template>
  <div class="ai-page-container">
    <el-card class="ai-consultant-card" shadow="never">
      <template #header>
        <div class="card-title">
          <span class="title-text">智能安全助手</span>
          <span class="title-desc">基于 DeepSeek 大模型，为您提供化学品问题指导</span>
        </div>
      </template>

      <div class="chat-wrapper">
        <div class="chat-messages" ref="chatBoxRef">
          <div v-for="(msg, index) in chatHistory" :key="index" :class="['message-item', msg.role]">
            <div class="message-avatar">
              <img :src="msg.role === 'ai' ? robotIcon : userIcon" alt="avatar" class="avatar-img">
            </div>
            <div class="message-bubble" v-html="formatContent(msg.content)"></div>
          </div>
          <div v-if="isTyping" class="message-item ai">
            <div class="message-avatar"><img :src="robotIcon" class="avatar-img"></div>
            <div class="message-bubble typing-dots">正在思考中...</div>
          </div>
        </div>

        <div class="chat-input-area">
          <el-input 
            v-model="chatInput" 
            placeholder="请在此描述您的问题，例如浓硫酸的应急处理方法..." 
            size="large"
            @keyup.enter="sendMessage" 
            :disabled="isTyping"
          >
            <template #append>
              <el-button @click="sendMessage" :loading="isTyping" type="primary">发送</el-button>
            </template>
          </el-input>
        </div>
      </div>
    </el-card>
    
    <div class="footer-placeholder">
       </div>
  </div>
</template>

<script setup>
import { ref, nextTick } from 'vue'
import axios from 'axios'
import robotIcon from '../assets/机器人.png'
import userIcon from '../assets/用户.png'

const chatInput = ref('')
const isTyping = ref(false)
const chatBoxRef = ref(null)

// 换回了你最初的专属提示词
const chatHistory = ref([
  { role: 'ai', content: '你好！我是危化品管理系统的专属 AI 助手。你可以向我询问任何化学品的相关信息、应急处理方案或实验室规章制度。有什么可以帮您？' }
])

const formatContent = (text) => text.replace(/\n/g, '<br>')

const scrollToBottom = () => {
  nextTick(() => {
    if (chatBoxRef.value) {
      chatBoxRef.value.scrollTop = chatBoxRef.value.scrollHeight
    }
  })
}

const sendMessage = async () => {
  if (!chatInput.value.trim()) return
  const userText = chatInput.value.trim()
  chatHistory.value.push({ role: 'user', content: userText })
  chatInput.value = ''
  isTyping.value = true
  scrollToBottom()

  try {
    const messagesBody = [
      { role: 'system', content: '你是一个专业的高校实验室危化品安全助手，回答要科学严谨、符合安全操作规范。' }
    ]
    chatHistory.value.forEach(msg => {
      messagesBody.push({ role: msg.role === 'ai' ? 'assistant' : 'user', content: msg.content })
    })

    const response = await axios.post('https://api.deepseek.com/chat/completions', {
      model: 'deepseek-chat',
      messages: messagesBody,
      temperature: 0.3
    }, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer sk-8f51ea20324748caa52d923fb620ecdf'
      }
    })

    chatHistory.value.push({ role: 'ai', content: response.data.choices[0].message.content })
  } catch (error) {
    chatHistory.value.push({ role: 'ai', content: '⚠️ 连接服务失败，请检查网络或 API Key 设置。' })
  } finally {
    isTyping.value = false
    scrollToBottom()
  }
}
</script>

<style scoped>
/*核心布局修改：让整个页面变成 Flex 弹性盒子 */
.ai-page-container {
  height: 100%;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
}

.ai-consultant-card {
  flex: 1; /* 撑满剩余空间 */
  display: flex;
  flex-direction: column;
  border-radius: 8px;
  border: none;
  margin-bottom: 20px; /* 和底部的间距 */
}

/* 穿透修改 el-card 的 body，让聊天区真正撑满 */
:deep(.el-card__body) {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 20px;
  overflow: hidden; /* 防止溢出双滚动条 */
}

.card-title { display: flex; flex-direction: column; }
.title-text { font-size: 18px; font-weight: bold; color: #303133; }
.title-desc { font-size: 12px; color: #909399; margin-top: 4px; }

.chat-wrapper {
  display: flex;
  flex-direction: column;
  flex: 1;
  overflow: hidden;
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  background-color: #f5f7fa; /* 极简的浅灰色背景 */
  border-radius: 8px;
  margin-bottom: 15px;
}

.message-item { display: flex; margin-bottom: 20px; align-items: flex-start; }
.message-item.user { flex-direction: row-reverse; }
.message-avatar { margin: 0 12px; flex-shrink: 0; }
.avatar-img { width: 40px; height: 40px; border-radius: 6px; object-fit: cover; }

.message-bubble {
  max-width: 75%;
  padding: 12px 16px;
  border-radius: 8px;
  font-size: 14px;
  line-height: 1.6;
  word-wrap: break-word;
  margin-top: 2px;
}

.message-item.ai .message-bubble { background-color: #fff; border: 1px solid #ebeef5; color: #303133; box-shadow: 0 2px 4px rgba(0,0,0,0.02); }
.message-item.user .message-bubble { background-color: #00B4D8; color: #fff; }

.chat-input-area { padding-bottom: 5px; flex-shrink: 0; }


.footer-placeholder {
  height: 40px;
  flex-shrink: 0;
}
</style>