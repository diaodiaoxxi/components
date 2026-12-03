// mock 版员工接口（替代 pms 的 @/api/userCenter/user，仅用于 demo）
// 约定：G 开头 + 数字的工号有效（如 G0001），否则返回 null 触发校验失败

// 根据工号动态生成员工信息（姓名按序号取姓氏池）
const surnamePools = ['张', '李', '王', '赵', '钱', '孙', '周', '吴', '郑', '冯']
const givenNamePools = ['伟', '芳', '娜', '敏', '静', '磊', '军', '洋', '勇', '艳']

function createEmployeeInfo(employeeNo) {
  const num = parseInt(employeeNo.slice(1), 10)
  const name = `${surnamePools[num % 10]}${givenNamePools[num % 10]}`
  return {
    employeeNo,
    name,
    orgName: '吉利汽车研究院',
    email: `${employeeNo.toLowerCase()}@geely.com`,
    // UserCard 头像：使用公开头像服务按姓名生成
    picture: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}`,
    currentStatus: num % 5 === 0 ? 0 : 1, // 0=已离职 1=在职
  }
}

// 模拟网络延迟
function delay(data, ms = 300) {
  return new Promise(resolve => setTimeout(() => resolve({ data }), ms))
}

// 根据工号查询单个员工（post）
export function getByEmpNo({ employeeNo }) {
  const isValid = /^G\d{3,6}$/.test(employeeNo || '')
  return delay(isValid ? createEmployeeInfo(employeeNo) : null)
}

// 根据工号数组批量查询员工（post，直接传数组）
export function listByEmpNos(employeeNos) {
  const data = (employeeNos || [])
    .filter(no => /^G\d{3,6}$/.test(no))
    .map(no => createEmployeeInfo(no))
  return delay(data)
}
