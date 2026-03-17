const CompressionPlugin = require('compression-webpack-plugin')
const webpack = require('webpack')
const path = require('path')

const isProd = process.env.NODE_ENV === 'production'

module.exports = {
  publicPath: isProd ? '/visual-drag-demo/' : './',
  configureWebpack: {
    resolve: {
      extensions: ['.tsx', '.ts', '.js', '.vue', '.json'],
    },
    entry: {
      app: './src/main.ts',
    },
    module: {
      rules: [
        {
          test: /\.ts$/,
          exclude: /node_modules/,
          use: [
            {
              loader: 'ts-loader',
              options: {
                appendTsSuffixTo: [/\.vue$/],
                transpileOnly: true,
              },
            },
          ],
        },
      ],
    },
    plugins: [
      new webpack.DefinePlugin({
        __VUE_OPTIONS_API__: true,
        __VUE_PROD_DEVTOOLS__: false,
        __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: false,
      }),
      ...(isProd
        ? [
            new CompressionPlugin({
              test: /\.js$|\.html$|\.css$|\.jpg$|\.jpeg$|\.png/,
              threshold: 10240,
              deleteOriginalAssets: false,
            }),
          ]
        : []),
    ],
  },
}
