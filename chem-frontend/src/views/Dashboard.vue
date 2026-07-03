<template>
  <div class="dashboard-container">
    <el-row :gutter="20" class="stat-cards">
      <el-col :span="6" v-for="(item, index) in stats" :key="index">
        <el-card shadow="hover" class="stat-card" :body-style="{ padding: '20px', display: 'flex', alignItems: 'center' }">
          <div class="stat-icon" :style="{ backgroundColor: item.color + '20', color: item.color }">
            <el-icon><component :is="item.icon" /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-title">{{ item.title }}</div>
            <div class="stat-value">{{ item.value }}</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="charts-row">
      <el-col :span="12">
        <el-card shadow="hover" class="chart-card">
          <template #header><div class="card-header"><span>危化品库存类别分布</span></div></template>
          <div ref="pieChartRef" class="chart-box"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="hover" class="chart-card">
          <template #header><div class="card-header"><span>近期领用动态趋势</span></div></template>
          <div ref="barChartRef" class="chart-box"></div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted, shallowRef, markRaw } from 'vue'
import * as echarts from 'echarts'
import { Box, DocumentChecked, Warning, User } from '@element-plus/icons-vue'

const stats = ref([
  { title: '在库危化品总数', value: '1,284', icon: markRaw(Box), color: '#00B4D8' },
  { title: '本月累计领用单', value: '356', icon: markRaw(DocumentChecked), color: '#67C23A' },
  { title: '库存预警试剂', value: '12', icon: markRaw(Warning), color: '#F56C6C' },
  { title: '活跃实验人员', value: '89', icon: markRaw(User), color: '#E6A23C' }
])

const pieChartRef = shallowRef(null)
const barChartRef = shallowRef(null)

onMounted(() => {
  initPieChart()
  initBarChart()
})

const initPieChart = () => {
  const chart = echarts.init(pieChartRef.value)
  chart.setOption({
    tooltip: { trigger: 'item' },
    legend: { bottom: '0%', left: 'center' },
    series: [{
      name: '库存类别', type: 'pie', radius: ['40%', '70%'], avoidLabelOverlap: false,
      itemStyle: { borderRadius: 10, borderColor: '#fff', borderWidth: 2 },
      label: { show: false, position: 'center' },
      emphasis: { label: { show: true, fontSize: 20, fontWeight: 'bold' } },
      labelLine: { show: false },
      color: ['#00B4D8', '#F56C6C', '#E6A23C', '#67C23A', '#909399'],
      data: [ { value: 450, name: '易燃液体' }, { value: 300, name: '腐蚀品' }, { value: 200, name: '毒害品' }, { value: 150, name: '氧化剂' }, { value: 184, name: '其他杂类' } ]
    }]
  })
  window.addEventListener('resize', () => chart.resize())
}

const initBarChart = () => {
  const chart = echarts.init(barChartRef.value)
  chart.setOption({
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: [ { type: 'category', data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'], axisTick: { alignWithLabel: true } } ],
    yAxis: [ { type: 'value' } ],
    series: [ { name: '领用申请单量', type: 'bar', barWidth: '40%', itemStyle: { borderRadius: [4, 4, 0, 0], color: '#00B4D8' }, data: [10, 52, 200, 334, 390, 330, 220] } ]
  })
  window.addEventListener('resize', () => chart.resize())
}
</script>

<style scoped>
.dashboard-container { height: 100%; box-sizing: border-box; padding-bottom: 20px;}
.stat-cards { margin-bottom: 20px; }
.stat-card { border-radius: 8px; border: none; }
.stat-icon { width: 48px; height: 48px; border-radius: 8px; display: flex; justify-content: center; align-items: center; font-size: 24px; margin-right: 15px; }
.stat-info { display: flex; flex-direction: column; }
.stat-title { font-size: 14px; color: #909399; margin-bottom: 4px; }
.stat-value { font-size: 24px; font-weight: bold; color: #303133; }
.chart-card { border-radius: 8px; border: none; }
.card-header { font-weight: bold; color: #303133; }
.chart-box { height: 260px; width: 100%; } /* 这里已经帮你调小了高度 */
</style>