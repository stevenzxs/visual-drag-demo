/**
 * 读取图片文件并返回 base64 数据 URL
 * @param file 图片文件
 * @returns Promise<string> base64 数据 URL
 */
export function readImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.includes('image')) {
      reject(new Error('只能插入图片'))
      return
    }

    const reader = new FileReader()
    reader.onload = (res) => {
      resolve(res.target?.result as string)
    }
    reader.onerror = (error) => {
      reject(error)
    }
    reader.readAsDataURL(file)
  })
}

/**
 * 从事件对象中获取文件
 * @param e 文件选择事件
 * @returns File | null
 */
export function getFileFromEvent(e: Event): File | null {
  const target = e.target as HTMLInputElement
  const file = target.files?.[0]
  // 重置 input 以便可以再次选择同一文件
  target.value = ''
  return file || null
}
