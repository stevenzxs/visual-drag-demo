export default function toast(message = '', type = 'error', duration = 1500) {
  if (window.$message) {
    if (type === 'error') {
      window.$message.error(message, { duration })
    } else if (type === 'success') {
      window.$message.success(message, { duration })
    } else if (type === 'warning') {
      window.$message.warning(message, { duration })
    } else {
      window.$message.info(message, { duration })
    }
  } else {
    console.log(`[${type.toUpperCase()}] ${message}`)
  }
}
