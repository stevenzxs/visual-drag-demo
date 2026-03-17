export type ToastType = 'error' | 'success' | 'warning' | 'info'

export default function toast(message: string = '', type: ToastType = 'error', duration: number = 1500): void {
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
