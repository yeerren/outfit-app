# 我的穿搭 - 智能衣橱 App

一款帮助用户管理衣橱、搭配套装的 Web 应用。支持拍照上传衣物、自由搭配、保存套装、查看好友衣橱。

## 功能

- **我的衣橱**：按分类（上衣、裤子、鞋子、帽子等）上传、删除衣物
- **搭配**：选择不同分类的衣物组合成套装
- **已保存**：查看、删除已保存的搭配
- **好友衣橱**：查看开放衣橱的好友，可自主选择是否开放自己的衣橱

## 技术栈

- React 18 + TypeScript + Vite
- Tailwind CSS
- Supabase（认证、数据库、存储）
- React Router

## 快速开始

1. 复制 `.env.example` 为 `.env`，填入 Supabase 配置
2. 执行 `npm install`
3. 执行 `npm run dev`
4. 在 Supabase 中执行 `supabase/schema.sql` 创建表结构

详细部署步骤请查看 **[部署指南.md](./部署指南.md)**。

## 项目结构

```
src/
├── components/    # 布局、通用组件
├── contexts/      # 认证等全局状态
├── pages/         # 页面
├── lib/           # Supabase 客户端
└── types/         # 类型定义
```

## License

MIT
