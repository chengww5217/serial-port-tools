import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// @ts-expect-error 该包未自带类型声明，仅作 PostCSS 插件使用
import hoverMediaFeature from 'postcss-hover-media-feature'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  css: {
    // 把所有 :hover 规则自动包进 @media (hover: hover)，
    // 让 hover 样式只在支持悬停的设备（鼠标）上生效，
    // 触摸屏点击后不会再“粘”在 hover 外观上。源码里照常写 :hover。
    postcss: {
      plugins: [hoverMediaFeature()],
    },
  },
})
