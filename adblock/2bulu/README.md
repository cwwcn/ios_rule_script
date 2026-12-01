# 两步路去广告与隐藏商城

## 功能说明

- 拦截旧的开屏、弹窗接口，并关闭新版冷启动、热启动和插屏广告配置。不保证屏蔽所有第三方广告或已缓存的素材。
- 直接拒绝发往两步路商城首页 `shop45920354.m.youzan.com/v2/showcase/homepage` 的网络请求，同时拦截来自这家店铺的共享接口和商品详情请求。在其他 App 打开同一个店铺链接也会匹配。
- 隐藏首页「装备」区块和「我的 → 两步路商城」。App 底栏的「装备」按钮可能仍显示。
- 不修改会员文案、状态或到期时间。

## 使用说明

1. 在 Quantumult X（iOS）开启重写和 MitM，确认 MitM 证书已安装且受信任。
2. 将下方重写合并进现有的 `[rewrite_local]`，不需要创建重复的区段。如果用了旧版会员重写，请删除匹配 `myVipInfo` 和 `/vip/message` 的两条。
3. 把两条商城 `host` 规则合并进现有的 `[filter_local]`，放在通用匹配规则前，并使用规则分流。已有条目不用重复添加。
4. 将下方 `[mitm]` 示例中的域名合并到已有的 `hostname =` 列表。新增的首页路径规则需要 `shop45920354.m.youzan.com`。
5. 保存后彻底退出两步路，再重新打开。

从上一版升级时，只需添加含 `/v2/showcase/homepage` 的重写，并在 MitM 列表追加 `shop45920354.m.youzan.com`。

## Quantumult X 配置

```ini
[rewrite_local]
^https?:\/\/helper\.2bulu\.com\/(?:getSplash|getPopInfo)(?:\?.*)?$ url reject
^https:\/\/helper\.2bulu\.com\/(?:adConfig\/get|getAppEntranceConfig)(?:\?.*)?$ url script-response-body https://raw.githubusercontent.com/cwwcn/ios_rule_script/master/adblock/2bulu/2bulu.js
^https:\/\/helper\.2bulu\.com\/(?:v9\/home\/indexConfig|promote\/getAppUserModule)(?:\?.*)?$ url script-response-body https://raw.githubusercontent.com/cwwcn/ios_rule_script/master/adblock/2bulu/2bulu.js
^https://shop45920354\.m\.youzan\.com/v2/showcase/homepage(?:\?[^#]*)?$ url reject
^https://h5\.youzan\.com/wscshop/showcase-api/homepage\.jsonp\?(?:[^&#]+&)*refHost=shop45920354\.m\.youzan\.com(?:&[^#]*)?$ url reject
^https://h5\.youzan\.com/ (?i)\r\n(?:Origin|Referer):[\t\x20]*https?://shop45920354(?:\.m)?\.youzan\.com(?=[/?#]|\r\n|$) url-and-header reject
^https://tuicashier\.youzan\.com/pay/wscgoods_order(?:\?.*)?$ (?i)\r\n(?:Origin|Referer):[\t\x20]*https?://shop45920354(?:\.m)?\.youzan\.com(?=[/?#]|\r\n|$) url-and-header reject
^https://(?:tuicashier|cashier)\.youzan\.com/[^?#]*\?(?:[^&#]*&)*(?:kdt_id|kdtId)=45728186(?:&[^#]*)?$ url reject

[filter_local]
host, shop45920354.m.youzan.com, reject
host, shop45920354.youzan.com, reject
# 如果第三方广告仍出现，可逐条取消注释。域名规则也会影响其他 App。
;host, ad-api.adn-plus.com.cn, reject
;host, s.funlinkads.com, reject
;host, bid.buluken.com, reject
;host, inner.baihemob.com, reject

[mitm]
hostname = helper.2bulu.com, shop45920354.m.youzan.com, h5.youzan.com, tuicashier.youzan.com, cashier.youzan.com
```

## 排查

- 验证首页入口时，在 Quantumult X 活动记录中查看店铺域名是否命中 `reject`。若请求进入 HTTP Analyzer，查看路径 `/v2/showcase/homepage` 的主文档是否返回 `404`。域名分流先拒绝连接时，HTTP Analyzer 可能没有这条 HTTP 记录。
- 若页面已经显示，且点击「装备」时没有新的首页主文档请求，App 可能复用了既有页面或缓存。网络规则只在发出请求时生效。
- 如果商品详情仍能加载，检查 `tuicashier.youzan.com` 和 `cashier.youzan.com` 请求是否变成 `404`。
- 反馈时提供 App 版本、广告出现位置和相关请求的域名与路径即可，不要贴查询参数、Cookie 或完整回包。

旧版开屏和弹窗路径参考 [blackmatrix7 的 Quantumult X 广告规则](https://github.com/blackmatrix7/ios_rule_script/blob/master/rewrite/QuantumultX/Advertising/Advertising.conf#L463)。
