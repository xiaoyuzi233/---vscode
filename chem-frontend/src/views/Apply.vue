<template>
  <div class="apply-container">
    <el-card shadow="never" class="box-card">
      
      <div class="toolbar">
        <el-form :inline="true" :model="queryParams" class="search-form">
          <el-form-item label="审批状态">
            <el-select v-model="queryParams.status" placeholder="全部状态" clearable style="width: 150px">
              <el-option label="待审批" :value="0" />
              <el-option label="使用中(已通过)" :value="1" />
              <el-option label="已驳回" :value="2" />
              <el-option label="已交还(闭环)" :value="3" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">搜索</el-button>
          </el-form-item>
        </el-form>
        
        <div class="action-btns">
          <el-button v-if="userRole === 1 || userRole === 3" type="success" @click="openApplyDialog">
            发起领用申请
          </el-button>
        </div>
      </div>

      <el-table :data="tableData" v-loading="loading" border stripe style="width: 100%">
        <el-table-column prop="id" label="申请单号" width="100" align="center" />
        <el-table-column prop="studentName" label="申请人姓名" width="120" align="center" />
        <el-table-column prop="chemNameCn" label="危化品名称" min-width="150" align="center" />
        <el-table-column prop="applyQty" label="申请数量 (瓶/克)" width="150" align="center" font-weight="bold" />
        <el-table-column prop="purpose" label="实验用途" min-width="180" show-overflow-tooltip />
        <el-table-column prop="applyTime" label="申请时间" width="170" align="center" />
        
        <el-table-column label="当前状态" width="120" align="center">
          <template #default="scope">
            <el-tag v-if="scope.row.status === 0" type="warning" effect="dark">待审批</el-tag>
            <el-tag v-else-if="scope.row.status === 1" type="primary" effect="dark">使用中</el-tag>
            <el-tag v-else-if="scope.row.status === 2" type="danger" effect="dark">已驳回</el-tag>
            <el-tag v-else-if="scope.row.status === 3" type="info" effect="dark">已交还(闭环)</el-tag>
          </template>
        </el-table-column>

        <el-table-column label="业务操作" width="180" align="center" fixed="right">
          <template #default="scope">
            
            <div v-if="scope.row.status === 0 && (userRole === 2 || userRole === 3)">
              <el-button size="small" type="success" plain @click="handleApprove(scope.row.id, 1)">同意</el-button>
              <el-button size="small" type="danger" plain @click="handleApprove(scope.row.id, 2)">驳回</el-button>
            </div>
            
            <div v-else-if="scope.row.status === 1 && (userRole === 1 || userRole === 3)">
              <el-button size="small" type="primary" @click="openReturnDialog(scope.row)">废液登记与交还</el-button>
            </div>

            <div v-else-if="scope.row.status === 3">
              <el-button size="small" type="info" plain @click="openDetailDialog(scope.row)">查看详情</el-button>
            </div>

            <span v-else style="color: #909399; font-size: 13px;">无可用操作</span>
            
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrap">
        <el-pagination
          v-model:current-page="queryParams.pageNum"
          v-model:page-size="queryParams.pageSize"
          :page-sizes="[10, 20, 50]"
          background
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          @size-change="handleSearch"
          @current-change="fetchData"
        />
      </div>
    </el-card>

    <el-dialog title="填写领用申请" v-model="dialogVisible" width="550px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="110px">
        <el-form-item label="危化品ID" prop="chemId">
          <el-input-number v-model="form.chemId" :min="1" placeholder="输入领用的化学品ID" style="width: 100%" />
        </el-form-item>
        <el-form-item label="申请数量" prop="applyQty">
          <el-input-number v-model="form.applyQty" :min="1" :max="100" style="width: 100%" />
        </el-form-item>
        <el-form-item label="实验用途" prop="purpose">
          <el-input v-model="form.purpose" type="textarea" :rows="3" placeholder="请详细说明申请该化学品用于什么实验..." />
        </el-form-item>
        <el-form-item label="废液处置预案" prop="wasteRecord">
          <el-input v-model="form.wasteRecord" type="textarea" :rows="2" placeholder="例如：产生的含卤素废液将收集于专用废液桶..." />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitApply" :loading="submitLoading">提交申请</el-button>
        </span>
      </template>
    </el-dialog>

    <el-dialog title="交还及废液登记详情台账" v-model="detailDialogVisible" width="500px" destroy-on-close>
      <el-form label-width="140px" style="padding-top: 10px;">
        <el-form-item label="实际消耗量(克/ml)：">
          <span style="font-weight: bold; color: #606266; font-size: 15px;">{{ currentDetail.actualUseQty }}</span>
        </el-form-item>
        <el-form-item label="产生废液量(克/ml)：">
          <span style="font-weight: bold; color: #606266; font-size: 15px;">{{ currentDetail.wasteQty }}</span>
        </el-form-item>
        <el-form-item label="实际废液去向：">
          <div style="background-color: #FFF0F6; border: 1px dashed #FF4D4F; padding: 10px; border-radius: 4px; color: #FF4D4F; line-height: 1.5; font-size: 14px; width: 100%;">
            <strong>审计追溯：</strong> {{ currentDetail.wasteRecord }}
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="primary" @click="detailDialogVisible = false">关闭窗口</el-button>
        </span>
      </template>
    </el-dialog>

    <el-dialog title="实物交还与废液登记" v-model="returnDialogVisible" width="550px" destroy-on-close>
      <div style="margin-bottom: 15px; color: #E6A23C; font-size: 13px;">
        <i class="el-icon-warning"></i> 提示：请如实填写实验消耗量与废液产出，数据将进入台账接受审计。
      </div>
      <el-form ref="returnFormRef" :model="returnForm" :rules="returnRules" label-width="130px">
        <el-form-item label="实际消耗量(克/ml)" prop="actualUseQty">
          <el-input-number v-model="returnForm.actualUseQty" :min="0" :precision="2" :step="1" style="width: 100%" />
        </el-form-item>
        <el-form-item label="产生废液量(克/ml)" prop="wasteQty">
          <el-input-number v-model="returnForm.wasteQty" :min="0" :precision="2" :step="1" style="width: 100%" />
        </el-form-item>
        <el-form-item label="实际废液去向" prop="wasteRecord">
          <el-input v-model="returnForm.wasteRecord" type="textarea" :rows="3" placeholder="详细说明：例已倾倒至1号实验室有机废液暂存桶..." />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="returnDialogVisible = false">取消</el-button>
          <el-button type="success" @click="submitReturn" :loading="returnLoading">确认交还闭环</el-button>
        </span>
      </template>
    </el-dialog>

  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import axios from 'axios'

// 获取当前登录用户的信息与角色 (1-学生, 2-导师, 3-管理员)
const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}')
const userRole = userInfo.role || 1 

const queryParams = reactive({ pageNum: 1, pageSize: 10, status: null })
const loading = ref(false)
const tableData = ref([])
const total = ref(0)

// 详情弹窗控制变量
const detailDialogVisible = ref(false)
const currentDetail = ref({
  actualUseQty: 0,
  wasteQty: 0,
  wasteRecord: ''
})

// 获取申请列表数据
const fetchData = async () => {
  loading.value = true
  try {
    const res = await axios.get('/api/apply/page', { params: queryParams })
    if (res.data.code === 200) {
      tableData.value = res.data.data.records || []
      total.value = res.data.data.total || 0
    }
  } catch (error) {
    ElMessage.error('获取列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => { queryParams.pageNum = 1; fetchData() }

// ================= 改进后：纯前端直接回显详情逻辑 =================
// ================= 修正后：纯前端直接回显详情逻辑 =================
const openDetailDialog = (row) => {
  // 核心：读取 row.useQty 和 row.returnQty（这是后端实体类对应的真实 JSON 键名）
  currentDetail.value = {
    actualUseQty: row.useQty || 0,        // 
    wasteQty: row.returnQty || 0,         // 
    wasteRecord: row.wasteRecord || '未登记'
  }
  detailDialogVisible.value = true
}

// ================= 发起申请逻辑 =================
const dialogVisible = ref(false)
const submitLoading = ref(false)
const formRef = ref(null)
const form = reactive({ chemId: null, applyQty: 1, purpose: '', wasteRecord: '' })

const rules = reactive({
  chemId: [{ required: true, message: '必须指定危化品ID', trigger: 'blur' }],
  purpose: [{ required: true, message: '请填写实验用途', trigger: 'blur' }],
  wasteRecord: [{ required: true, message: '必须提供废弃物处置预案', trigger: 'blur' }]
})

const openApplyDialog = () => {
  form.chemId = null
  form.applyQty = 1
  form.purpose = ''
  form.wasteRecord = ''
  dialogVisible.value = true
}

const submitApply = () => {
  formRef.value.validate(async (valid) => {
    if (valid) {
      submitLoading.value = true
      try {
        const payload = { ...form, studentId: userInfo.id || 999 }
        const res = await axios.post('/api/apply/submit', payload)
        if (res.data.code === 200) {
          ElMessage.success('申请提交成功，请等待导师审批')
          dialogVisible.value = false
          fetchData()
        } else {
          ElMessage.error(res.data.message || '提交失败')
        }
      } catch (error) {
        ElMessage.error('网络请求失败')
      } finally {
        submitLoading.value = false
      }
    }
  })
}

// ================= 导师审批逻辑 =================
const handleApprove = (applyId, status) => {
  const actionName = status === 1 ? '同意' : '驳回'
  const actionType = status === 1 ? 'success' : 'warning'
  
  ElMessageBox.confirm(`您确定要 ${actionName} 该领用申请吗？(同意后将自动出库)`, '审批确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: actionType,
  }).then(async () => {
    try {
      const res = await axios.post('/api/apply/approve', null, {
        params: { applyId: applyId, status: status }
      })
      if (res.data.code === 200) {
        ElMessage.success(`审批操作成功！`)
        fetchData()
      } else {
        ElMessage.error(res.data.message || '审批失败')
      }
    } catch (error) {
      ElMessage.error('审批网络请求失败')
    }
  }).catch(() => {})
}

// ================= ⭐ 实物交还与废液登记逻辑 =================
const returnDialogVisible = ref(false)
const returnLoading = ref(false)
const returnFormRef = ref(null)

const returnForm = reactive({
  id: null,
  actualUseQty: 0,
  wasteQty: 0,
  wasteRecord: ''
})

const returnRules = reactive({
  actualUseQty: [{ required: true, message: '请填写实际消耗量', trigger: 'blur' }],
  wasteQty: [{ required: true, message: '请填写产生的废液量', trigger: 'blur' }],
  wasteRecord: [{ required: true, message: '请详细说明废液的真实去向', trigger: 'blur' }]
})

const openReturnDialog = (row) => {
  returnForm.id = row.id
  returnForm.actualUseQty = 0
  returnForm.wasteQty = 0
  returnForm.wasteRecord = row.wasteRecord || '' 
  returnDialogVisible.value = true
}

const submitReturn = () => {
  returnFormRef.value.validate(async (valid) => {
    if (valid) {
      returnLoading.value = true
      try {
        const res = await axios.post('/api/apply/return', returnForm)
        if (res.data.code === 200) {
          ElMessage.success('已成功登记废液并交还实物，流程闭环！')
          returnDialogVisible.value = false
          fetchData()
        } else {
          ElMessage.error(res.data.message || '交还登记失败')
        }
      } catch (error) {
        ElMessage.error('网络请求失败')
      } finally {
        returnLoading.value = false
      }
    }
  })
}

onMounted(() => { fetchData() })
</script>

<style scoped>
.apply-container { height: 100%; }
.box-card { border-radius: 8px; border: none; }
.toolbar { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 20px; }
.pagination-wrap { margin-top: 20px; display: flex; justify-content: flex-end; }
</style>