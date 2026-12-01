# 两步路去广告与隐藏商城

## 功能说明

- 拦截旧的开屏、弹窗接口，并关闭新版冷启动、热启动和插屏广告配置。不保证屏蔽所有第三方广告或已缓存的素材。
- 直接拦截两步路商城入口 `shop45920354.m.youzan.com/v2/showcase/homepage`，同时拦截共享首页、商品页和商品接口。点「装备」后商城页面无法加载。
- 隐藏首页「装备」区块和「我的 → 两步路商城」。App 底栏的「装备」按钮可能仍显示。
- 不修改会员文案、状态或到期时间。

## 使用说明

1. 在 Quantumult X（iOS）开启重写和 MitM，确认 MitM 证书已安装且受信任。
2. 将下方重写合并进现有的 `[rewrite_local]`，不需要创建重复的区段。如果用了旧版会员重写，请删除匹配 `myVipInfo` 和 `/vip/message` 的两条。
3. 把两条商城 `host` 规则合并进现有的 `[filter_local]`，放在通用匹配规则前，并使用规则分流。已有条目不用重复添加。
4. 在现有 `[mitm]` 的 `hostname =` 列表保留或添加 `helper.2bulu.com`、`h5.youzan.com`、`tuicashier.youzan.com` 和 `cashier.youzan.com`。`h5.2bulu.com` 如果只为旧会员规则添加，可以移除。
5. 保存后彻底退出两步路再重新打开。若 WebView 仍显示旧页面，清除两步路缓存或重启 App 后再点「装备」。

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
hostname = helper.2bulu.com, h5.youzan.com, tuicashier.youzan.com, cashier.youzan.com
```

## 排查

- 如果入口仍能打开，确认精确入口规则没有被 `;` 注释，并检查 HTTP Analyzer 中该 URL 是否返回 `404`。
- WebView 可能显示缓存页面。彻底退出两步路并清理缓存后再测试。
- 如果商品详情仍能加载，检查 `tuicashier.youzan.com` 和 `cashier.youzan.com` 请求是否变成 `404`。
- 反馈时提供 App 版本、广告出现位置和相关请求的域名与路径即可，不要贴查询参数、Cookie 或完整回包。
