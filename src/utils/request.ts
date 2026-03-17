export const urlRE = /(https?):\/\/[-A-Za-z0-9+&@#/%?=~_|!:,.;]+[-A-Za-z0-9+&@#/%=~_|]/

export interface RequestOptions {
  url: string
  method: 'GET' | 'POST' | 'PUT' | 'DELETE'
  data?: [string, string][]
  series?: boolean
  requestCount?: number
  time?: number
  paramType?: 'array' | 'object'
}

function request(options: RequestOptions): Promise<string> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.timeout = 6000

    let url = getURL(options.url)
    if (options.method === 'GET' && options.data) {
      url += `${getURLParam(options.data)}`
    }

    xhr.open(options.method, url)

    xhr.ontimeout = reject
    xhr.onerror = reject
    xhr.onload = (e: ProgressEvent<XMLHttpRequestEventTarget>) => {
      resolve((e.target as XMLHttpRequest).response)
    }

    xhr.send(JSON.stringify(getURLData(options.data, options.paramType)))
  })
}

function getURLParam(data: [string, string][]): string {
  let result = ''
  data.forEach((item) => {
    if (item[0]) {
      result += `&${item[0]}=${item[1]}`
    }
  })

  return result ? `?${result}` : ''
}

function getURLData(
  data: [string, string][] | undefined,
  paramType: 'array' | 'object' | undefined,
): [string, string][] | Record<string, string> | '' {
  if (!data) return ''

  if (paramType === 'array') {
    return data
  }

  const result: Record<string, string> = {}
  data.forEach((item) => {
    if (item[0]) {
      result[item[0]] = item[1]
    }
  })

  return result
}

export function getURL(url: string): string {
  return url.startsWith('http') ? url : `https://${url}`
}

export type ResponseType = 'object' | 'array' | 'string'

/**
 *
 * @param options 请求的相关参数
 * @param obj 需要修改的数据的父对象
 * @param key 需要修改的数据在父对象中对应的 key
 * @param responseType 需要修改的数据对应的类型
 * @returns 可以取消请求的函数
 */
export default function requestWarpper(
  options: RequestOptions,
  obj: Record<string, unknown>,
  key: string,
  responseType: ResponseType = 'object',
): () => void {
  let count = 0
  let timer: ReturnType<typeof setInterval> | undefined
  const url = options?.url
  if ((url && !/^\d+$/.test(url)) || urlRE.test(getURL(url))) {
    if (!options.series) {
      request(options)
        .then((data) => {
          if (responseType === 'object' || responseType === 'array') {
            obj[key] = JSON.parse(data)
          } else {
            obj[key] = data
          }
        })
        .catch((err: Error | string) => {
          if (window.$message) {
            window.$message.error((err as Error)?.message || err)
          }
        })
    } else {
      timer = setInterval(() => {
        if (options.requestCount != undefined && options.requestCount != 0 && options.requestCount <= count) {
          clearInterval(timer)
          return
        }

        count++
        request(options)
          .then((data) => {
            if (responseType === 'object' || responseType === 'array') {
              obj[key] = JSON.parse(data)
            } else {
              obj[key] = data
            }
          })
          .catch((err: Error | string) => {
            if (window.$message) {
              window.$message.error((err as Error)?.message || err)
            }
          })
      }, options.time)
    }
  }

  return function cancelRequest(): void {
    if (timer) {
      clearInterval(timer)
    }
  }
}
