---
title: 大语言模型是怎么「说话」的：Token、上下文与采样
description: 从 Token 切分、上下文窗口到温度采样，看懂一次模型调用里到底发生了什么。
date: 2026-12-02
stage: llm
order: 1
tags: [原理]
draft: true
---

> [!NOTE]
> 这是排版用的示例草稿，第 5 步会替换成正式内容。

## Token：模型眼中的文字

模型并不直接读汉字或单词，而是读 Token。

```python
tokens = tokenizer.encode("把 AI 学明白")
print(len(tokens))
```

## 上下文窗口

上下文窗口决定了模型一次能「看到」多少内容。

## 采样：为什么同一个问题答案不一样

| 参数 | 作用 |
| --- | --- |
| temperature | 控制随机程度 |
| top_p | 只在概率最高的一部分 Token 里采样 |
