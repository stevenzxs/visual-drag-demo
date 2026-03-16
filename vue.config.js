const CompressionPlugin = require('compression-webpack-plugin')
const webpack = require('webpack')

const isProd = process.env.NODE_ENV === 'production'

module.exports = {
  publicPath: isProd ? '/visual-drag-demo/' : './',
  configureWebpack: () => {
    const plugins = [
      new webpack.DefinePlugin({
        __VUE_OPTIONS_API__: true,
        __VUE_PROD_DEVTOOLS__: false,
        __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: false,
      }),
    ]

    if (isProd) {
      plugins.push(
        new CompressionPlugin({
          test: /\.js$|\.html$|\.css$|\.jpg$|\.jpeg$|\.png/, // 需要压缩的文件类型
          threshold: 10240, // 归档需要进行压缩的文件大小最小值，这个对 10K 以上的进行压缩
          deleteOriginalAssets: false, // 是否删除原文件
        }),
      )
    }

    return { plugins }
  },
}
