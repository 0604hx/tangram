<template>
    <Layout title="关于">
        <wd-card title="ℹ️ 七巧板简介">
            <wd-text type="primary" text="七巧板（tangram）" />是一种中国传统益智玩具，又称七巧图、智慧板。

            <view class="mt-2">
                <wd-text text='历史渊源：' bold />七巧板由北宋黄伯思的《燕几图》和明朝严澄的《蝶几谱》演变而来。19 世纪初在西方流行，外国人称其为唐图（Tangram）。
            </view>

            <view class="mt-2">
                <wd-text text='组成结构：' bold />传统七巧板的完整图案为一正方形，分开后分别是五块等腰直角三角形（两块小型、一块中型和两块大型）、一块正方形和一块平行四边形。
            </view>

            <view class="mt-2">
                <wd-text text='文化价值：' bold />不仅蕴含着严谨的数学规律，还在现代设计中广泛应用，是中国传统文化中极具特色的<wd-text type="primary" text="智力游戏"></wd-text>。
            </view>
        </wd-card>

        <wd-card title="🎉 关于本程序">
            本程序为开源项目，任何人可查阅源代码🚀。
        </wd-card>

        <wd-card title="📫 联系我">
            请在 CSDN（专业开发者社区）搜索 <wd-text text="⌈集成显卡⌋" type="primary" /> 私信联系开发者。
            <view class="mt-2">
                也欢迎到我的<wd-text text='👉个人博客👈' type="primary" @click="copyBlog"/>查看相关文章，一起交流学习🤝。
            </view>
        </wd-card>

        <view class="text-center mt-2">
            <wd-text size="22rpx" :text="versionText" />
        </view>
    </Layout>
</template>

<script setup>
    import { isH5, isWeixin, isApp, copyText } from '@U'

    const versionText = `当前版本：${__APP_VERSION__}（运行环境：${isH5?"H5":(isWeixin?"微信小程序":(isApp?"APP":"未知"))}）`

    const copyBlog = ()=>{
        copyText('https://blog.csdn.net/ssrc0604hx?type=blog')
    }
</script>