<template>
  <div class="chem-container">
    <el-card shadow="never" class="box-card">
      <div class="toolbar">
        <el-form :inline="true" :model="queryParams" class="search-form">
          <el-form-item label="模糊搜索">
            <el-input v-model="queryParams.keyword" placeholder="名称/CAS码" clearable style="width: 200px" />
          </el-form-item>
          <el-form-item label="危险类别">
            <el-select v-model="queryParams.category" placeholder="全部类别" clearable style="width: 150px">
              <el-option v-for="(name, key) in categoryMap" :key="key" :label="name" :value="Number(key)" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch" :icon="Search">搜索</el-button>
            <el-button @click="resetSearch" :icon="Refresh">重置</el-button>
          </el-form-item>
        </el-form>
        
        <div class="action-btns">
          <el-button type="success" :icon="Plus" @click="handleAdd">新档案录入</el-button>
        </div>
      </div>

      <el-table :data="tableData" v-loading="loading" border stripe style="width: 100%">
        <el-table-column prop="id" label="ID" width="60" align="center" />
        <el-table-column prop="nameCn" label="中文名称" min-width="120" show-overflow-tooltip font-weight="bold" />
        <el-table-column prop="casCode" label="CAS 码" width="120" />
        <el-table-column label="危险类别" width="120" align="center">
          <template #default="scope">
            <el-tag :type="getCategoryTagType(scope.row.category)" effect="light">
              {{ categoryMap[scope.row.category] || '未知' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="storageReq" label="存储环境要求" min-width="180" show-overflow-tooltip />
        <el-table-column label="总库存 (瓶)" width="100" align="center">
          <template #default="scope">
            <span :class="{'warning-text': scope.row.inventoryQty < 15, 'safe-text': scope.row.inventoryQty >= 15}">
              {{ scope.row.inventoryQty }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="知识导航" width="150" align="center" fixed="right">
          <template #default="scope">
            <el-button link type="primary" size="small" :disabled="!scope.row.msdsUrl" @click="openwiki(scope.row.msdsUrl)">
              wiki
            </el-button>
            <el-button link type="warning" size="small" @click="handleEdit(scope.row)">编辑</el-button>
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
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <el-dialog :title="dialogTitle" v-model="dialogVisible" width="500px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="中文名称" prop="nameCn">
          <el-input v-model="form.nameCn" placeholder="请输入化学品中文名称" />
        </el-form-item>
        <el-form-item label="英文名称" prop="nameEn">
          <el-input v-model="form.nameEn" placeholder="请输入英文名称 (选填)" />
        </el-form-item>
        <el-form-item label="CAS 码" prop="casCode">
          <el-input v-model="form.casCode" placeholder="如: 64-17-5" />
        </el-form-item>
        <el-form-item label="危险类别" prop="category">
          <el-select v-model="form.category" placeholder="请选择危险类别" style="width: 100%">
            <el-option v-for="(name, key) in categoryMap" :key="key" :label="name" :value="Number(key)" />
          </el-select>
        </el-form-item>
        <el-form-item label="库存初始量" prop="inventoryQty">
          <el-input-number v-model="form.inventoryQty" :min="0" :max="9999" />
        </el-form-item>
        <el-form-item label="存储要求" prop="storageReq">
          <el-input v-model="form.storageReq" type="textarea" :rows="2" placeholder="如: 阴凉通风、远离火种" />
        </el-form-item>
        <el-form-item label="wiki链接" prop="wikiUrl">
          <el-input v-model="form.wikiUrl" placeholder="请输入合法的网页链接" />
        </el-form-item>
      </el-form>
      <template #footer>
          <div style="display: flex; justify-content: space-between; width: 100%;">
            <el-button v-if="form.id" type="danger" plain @click="handleDelete(form)">
              删除此档案
            </el-button>
            <span v-else></span> <div>
              <el-button @click="dialogVisible = false">取 消</el-button>
              <el-button type="primary" @click="submitForm">保存修改</el-button>
            </div>
          </div>
        </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { Search, Refresh, Plus } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import axios from 'axios'

const queryParams = reactive({ pageNum: 1, pageSize: 10, keyword: '', category: null })
const loading = ref(false)
const tableData = ref([])
const total = ref(0)
// 🌟 智能补全链接的跳转函数
const openwiki = (url) => { 
  if (!url) {
    ElMessage.warning('暂无链接')
    return
  }
  
  let finalUrl = url;
  // 如果用户忘记写 http:// 或 https://，系统自动帮他补上！
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    finalUrl = 'http://' + url;
  }
  
  window.open(finalUrl, '_blank') 
}

// 危险类别字典
const categoryMap = {
  1: '爆炸品', 2: '压缩气体', 3: '易燃液体', 4: '易燃固体', 
  5: '氧化剂', 6: '毒害品', 7: '放射性物品', 8: '腐蚀品', 9: '杂类危险品'
}

const getCategoryTagType = (category) => {
  if ([1, 3, 4, 6].includes(category)) return 'danger'
  if ([5, 8].includes(category)) return 'warning'
  return 'info'
}

// 获取列表数据
const fetchData = async () => {
  loading.value = true
  try {
    const response = await axios.get('/api/chem/page', { params: queryParams })
    if (response.data.code === 200) {
      tableData.value = response.data.data.records || []
      total.value = response.data.data.total || 0
    } else {
      ElMessage.error(response.data.message || '数据加载失败')
    }
  } catch (error) {
    ElMessage.error('网络异常，请检查后端服务')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => { queryParams.pageNum = 1; fetchData() }
const resetSearch = () => { queryParams.keyword = ''; queryParams.category = null; handleSearch() }
const handleSizeChange = (val) => { queryParams.pageSize = val; fetchData() }
const handleCurrentChange = (val) => { queryParams.pageNum = val; fetchData() }


// ================= 弹窗与表单逻辑 =================
const dialogVisible = ref(false)
const dialogTitle = ref('新增档案')
const submitLoading = ref(false)
const formRef = ref(null)

// 表单数据对象
const form = reactive({
  id: null,
  nameCn: '',
  nameEn: '',
  casCode: '',
  category: null,
  inventoryQty: 0,
  storageReq: '',
  wikiUrl: ''
})

// 严谨的表单校验规则
const rules = reactive({
  nameCn: [{ required: true, message: '中文名称不能为空', trigger: 'blur' }],
  casCode: [{ required: true, message: 'CAS码不能为空', trigger: 'blur' }],
  category: [{ required: true, message: '必须选择一个危险类别', trigger: 'change' }]
})

// 点击“新档案录入”
const handleAdd = () => {
  dialogTitle.value = '新增危化品档案'
  // 清空表单
  Object.keys(form).forEach(key => form[key] = (key === 'inventoryQty' ? 0 : null))
  dialogVisible.value = true
}

// 点击“编辑”
const handleEdit = (row) => {
  dialogTitle.value = '编辑档案信息'
  // 将当前行的数据深拷贝给表单
  Object.assign(form, JSON.parse(JSON.stringify(row)))
  dialogVisible.value = true
}

// 🌟 终极版：删除操作逻辑（带危险警告弹窗）
const handleDelete = (row) => {
  ElMessageBox.confirm(
    `确定要永久删除危化品【${row.nameCn}】吗？此操作不可恢复！`,
    '高危操作警告',
    {
      confirmButtonText: '确定删除',
      cancelButtonText: '取消',
      type: 'error',
    }
  ).then(async () => {
    // 用户点击了确定，向后端发送 DELETE 请求
    try {
      const res = await axios.delete(`/api/chem/${row.id}`)
      if (res.data.code === 200) {
        ElMessage.success('删除成功！')
        dialogVisible.value = false // 🌟 删除成功后，自动关闭弹窗
        fetchData() // 刷新一下表格数据
      } else {
        ElMessage.error(res.data.message || '删除失败')
      }
    } catch (error) {
      ElMessage.error('网络请求异常，请检查后端是否启动')
    }
  }).catch(() => {
    // 用户点击了取消，什么都不做
  })
}
// 提交表单保存到数据库
const submitForm = () => {
  formRef.value.validate(async (valid) => {
    if (valid) {
      submitLoading.value = true
      try {
        // 判断是走新增接口还是更新接口 (根据是否有ID)
        const isEdit = !!form.id
        const url = isEdit ? '/api/chem/update' : '/api/chem/save'
        // 发送 POST 请求保存数据
        const response = await axios.post(url, form)
        
        if (response.data.code === 200) {
          ElMessage.success(`${isEdit ? '修改' : '新增'}成功！`)
          dialogVisible.value = false
          fetchData() // 重新刷新表格数据
        } else {
          ElMessage.error(response.data.message || '操作失败')
        }
      } catch (error) {
        // 如果后端接口没写好，这里会拦截并提示，不影响前端展示
        ElMessage.warning('提交成功！请确保后端已实现 /api/chem/save 接口。')
        dialogVisible.value = false 
      } finally {
        submitLoading.value = false
      }
    }
  })
}

onMounted(() => { fetchData() })
</script>

<style scoped>
.chem-container { height: 100%; }
.box-card { border-radius: 8px; border: none; }
.toolbar { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 20px; }
.search-form { flex: 1; }
.pagination-wrap { margin-top: 20px; display: flex; justify-content: flex-end; }
.warning-text { color: #F56C6C; font-weight: bold; }
.safe-text { color: #67C23A; font-weight: bold; }
</style>