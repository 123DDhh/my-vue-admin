<template>
  <div class="home">
    <h1>用户信息管理</h1>

    <!-- 搜索和新增区域 - 使用 el-input 和 el-button -->
    <div class="operation-bar">
      <el-input
        v-model="searchKeyword"
        placeholder="请输入姓名进行搜索..."
        style="width: 200px; margin-right: 15px;"
        clearable
      />
      <el-button type="primary" @click="openAddDialog">新增用户</el-button>
    </div>

    <!-- 用户数据表格 - 使用 el-table -->
    <el-table :data="filteredUsers" border style="width: 100%; margin-top: 20px;">
      <el-table-column prop="id" label="用户ID" width="100" />
      <el-table-column prop="name" label="姓名" width="120" />
      <el-table-column prop="age" label="年龄" width="100" />
      <el-table-column prop="gender" label="性别" width="100">
        <template #default="scope">
          {{ scope.row.gender === 'male' ? '男' : '女' }}
        </template>
      </el-table-column>
      <el-table-column prop="email" label="邮箱" />
      <el-table-column prop="role" label="角色" width="120">
        <template #default="scope">
          {{ scope.row.role === 'admin' ? '管理员' : scope.row.role === 'user' ? '普通用户' : '访客' }}
        </template>
      </el-table-column>
      <el-table-column label="操作" width="180">
        <template #default="scope">
          <el-button size="small" @click="editUser(scope.row)">编辑</el-button>
          <el-button size="small" type="danger" @click="deleteUser(scope.row.id)">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 新增/编辑用户的对话框 - 使用 el-dialog 和 el-form -->
    <el-dialog
      v-model="showAddDialog"
      :title="isEditing ? '编辑用户' : '新增用户'"
      width="500px"
      @close="closeDialog"
    >
      <el-form :model="formData" label-width="80px">
        <el-form-item label="姓名">
          <el-input v-model="formData.name" autocomplete="off" />
        </el-form-item>
        <el-form-item label="年龄">
          <el-input v-model.number="formData.age" type="number" autocomplete="off" />
        </el-form-item>
        <el-form-item label="性别">
          <el-radio-group v-model="formData.gender">
            <el-radio label="male">男</el-radio>
            <el-radio label="female">女</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="邮箱">
          <el-input v-model="formData.email" autocomplete="off" />
        </el-form-item>
        <el-form-item label="角色">
  <el-select v-model="formData.role" placeholder="请选择角色">
    <el-option label="管理员" value="admin" />
    <el-option label="普通用户" value="user" />
    <el-option label="访客" value="guest" />
  </el-select>
</el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="closeDialog">取消</el-button>
          <el-button type="primary" @click="submitForm">确认</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>
<script setup lang="ts">
import { ref, computed, reactive } from 'vue'
// 引入ElMessage用于消息提示（可选）
import { ElMessage, ElMessageBox } from 'element-plus'

// 定义用户数据的类型
interface User {
  id: number
  name: string
  age: number
  gender: 'male' | 'female'
  email: string
  role: 'admin' | 'user' | 'guest' // 新增角色字段
}
// 定义批量操作选项的类型
interface BatchActionOptions {
  userIds: number[]      // 用户ID数组
  actionType: 'disable' | 'export' | 'assign' // 操作类型
  remark?: string        // 可选备注（?表示该字段可选）
}
// 一个使用自定义类型作为参数的函数示例
const simulateBatchAction = (options: BatchActionOptions) => {
  console.log(`对用户ID为 ${options.userIds.join(', ')} 执行【${options.actionType}】操作`)
  if (options.remark) {
    console.log('备注：', options.remark)
  }
  // 这里可以扩展实际逻辑
}
// 搜索关键词
const searchKeyword = ref('')
// 用户列表数据
const userList = ref<User[]>([
  { id: 1, name: '张三', age: 25, gender: 'male', email: 'zhangsan@example.com', role: 'admin' },
  { id: 2, name: '李四', age: 30, gender: 'female', email: 'lisi@example.com', role: 'user' },
  { id: 3, name: '王五', age: 28, gender: 'male', email: 'wangwu@example.com', role: 'user' },
  { id: 4, name: '赵六', age: 35, gender: 'female', email: 'zhaoliu@example.com', role: 'guest' }
])

// 对话框状态
const showAddDialog = ref(false)
const isEditing = ref(false)
const editingUserId = ref<number | null>(null)

// 表单数据
const formData = reactive({
  name: '',
  age: 0,
  gender: 'male' as 'male' | 'female',
  email: '',
  role: 'user' as 'admin' | 'user' | 'guest' // 新增，默认角色为 ‘user’
})

// 计算属性：根据关键词过滤用户列表
const filteredUsers = computed(() => {
  if (!searchKeyword.value.trim()) return userList.value
  return userList.value.filter(user =>
    user.name.toLowerCase().includes(searchKeyword.value.toLowerCase())
  )
})

// 打开新增对话框
const openAddDialog = () => {
  isEditing.value = false
  editingUserId.value = null
  resetForm()
  showAddDialog.value = true
}

// 打开编辑对话框
const editUser = (user: User) => {
  isEditing.value = true
  editingUserId.value = user.id
  formData.name = user.name
  formData.age = user.age
  formData.gender = user.gender
  formData.email = user.email
  showAddDialog.value = true
}

// 删除用户（使用Element Plus的确认框）
const deleteUser = async (id: number) => {
  try {
    await ElMessageBox.confirm(
      '确定要删除这个用户吗？此操作不可撤销。',
      '警告',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )

    // 1. 先查找用户索引
    const userIndex = userList.value.findIndex(user => user.id === id)

    // 2. 明确进行“未找到”的判断（类型收窄的关键步骤）
    if (userIndex === -1) {
      ElMessage.warning('未找到要删除的用户！')
      return // 提前返回，避免执行后面的代码
    }

    // 3. 现在TypeScript可以确信userIndex一定不是-1
    userList.value.splice(userIndex, 1)
    ElMessage.success('删除成功！')

  } catch {
    // 用户点击了取消
    console.log('取消删除')
  }
}

// 提交表单
const submitForm = () => {
    // 添加一个简单的必填字段验证
  if (!formData.name.trim()) {
    ElMessage.warning('用户姓名不能为空！')
    return // 验证失败，提前退出函数
  }
  if (formData.age <= 0) {
    ElMessage.warning('请输入有效的年龄！')
    return
  }
  if (isEditing.value && editingUserId.value !== null) {
    // 编辑模式：更新现有用户
    const index = userList.value.findIndex(user => user.id === editingUserId.value)
    if (index !== -1) {
      userList.value[index] = { ...userList.value[index], ...formData }
      ElMessage.success('用户信息更新成功！')
    }
  } else {
    // 新增模式：添加新用户
    const newId = userList.value.length > 0 
      ? Math.max(...userList.value.map(u => u.id)) + 1 
      : 1
    userList.value.push({
      id: newId,
      ...formData
    })
    ElMessage.success('用户新增成功！')
  }
  closeDialog()
}

// 关闭对话框
const closeDialog = () => {
  showAddDialog.value = false
  resetForm()
}

// 重置表单
const resetForm = () => {
  formData.name = ''
  formData.age = 0
  formData.gender = 'male'
  formData.email = ''
  isEditing.value = false
  editingUserId.value = null
}
</script>
<style scoped>
.home {
  padding: 20px;
}
.operation-bar {
  margin-bottom: 20px;
  display: flex;
  align-items: center;
}
</style>