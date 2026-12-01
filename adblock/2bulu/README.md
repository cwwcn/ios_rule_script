# 两步路会员信息重写、去广告与隐藏商城

## 功能说明

- 保留原有的 VIP / SVIP 会员信息重写。只修改客户端收到的信息，不更改服务器上的订阅状态。
- 拦截旧的开屏、弹窗接口，并关闭新版冷启动、热启动和插屏广告配置。不保证屏蔽所有第三方广告或已缓存的素材。
- 隐藏首页「装备」和「我的 → 两步路商城」，并阻止两步路的有赞店铺加载。不拦截其他有赞店铺，也不删除线路、赛事、约伴和保险入口。App 内写死的按钮可能仍然显示。

## 支持平台

- Quantumult X（iOS）

## 使用说明

1. 开启重写和 MitM，确认 MitM 证书已安装且受信任。
2. 将下方规则合并到已有的对应区段，不要重复创建区段。旧用户请先移除旧版两步路重写，再复制新版规则；**只刷新脚本不会新增规则**。
3. 两条商城 `host` 规则放进已有的 `[filter_local]`，置于通用匹配规则前，并使用规则分流。已有的 MitM 域名不用重复添加。
4. 保存后彻底退出并重新打开两步路。检查开屏、模块跳转、首页和「我的」，再打开会员页确认会员信息。

## 配置

### Quantumult X

```ini
[rewrite_local]
^https:\/\/h5\.2bulu\.com\/api\/v9\/vip\/myVipInfo\?(?:[^&#]+&)*userId=[^&#]+(?:&[^#]*)?$ url script-response-body https://raw.githubusercontent.com/cwwcn/ios_rule_script/master/adblock/2bulu/2bulu.js
^https:\/\/helper\.2bulu\.com\/vip\/message(?:\?.*)?$ url script-response-body https://raw.githubusercontent.com/cwwcn/ios_rule_script/master/adblock/2bulu/2bulu.js
^https?:\/\/helper\.2bulu\.com\/(?:getSplash|getPopInfo)(?:\?.*)?$ url reject
^https:\/\/helper\.2bulu\.com\/(?:adConfig\/get|getAppEntranceConfig)(?:\?.*)?$ url script-response-body https://raw.githubusercontent.com/cwwcn/ios_rule_script/master/adblock/2bulu/2bulu.js
^https:\/\/helper\.2bulu\.com\/(?:v9\/home\/indexConfig|promote\/getAppUserModule)(?:\?.*)?$ url script-response-body https://raw.githubusercontent.com/cwwcn/ios_rule_script/master/adblock/2bulu/2bulu.js

[filter_local]
host, shop45920354.m.youzan.com, reject
host, shop45920354.youzan.com, reject
# 如果第三方广告仍出现，可逐条取消注释。域名规则也会影响其他 App。
;host, ad-api.adn-plus.com.cn, reject
;host, s.funlinkads.com, reject
;host, bid.buluken.com, reject
;host, inner.baihemob.com, reject

[mitm]
hostname = h5.2bulu.com, helper.2bulu.com
```

## 排查

- 不需要隐藏商城时，移除最后一条重写和两条商城域名规则即可，不影响会员或去广告。
- 如果开屏或插屏仍出现，先查看 HTTP Analyzer 是否记录到 `adConfig/get` 和 `getAppEntranceConfig`，以及是否命中重写，再考虑启用备用域名规则。
- 反馈时提供 App 版本、广告出现位置和相关请求的域名与路径即可，不要贴查询参数、Cookie 或完整回包。
- 本版已用真机抓包中的回包离线重放验证；实际显示效果仍需装上新版规则后在 iPhone 上确认。

## 参考

- [Curtinp118 的两步路会员信息重写](https://github.com/curtinp118/Scripthub/tree/main/scripts/2bulu)
- [blackmatrix7 的 Quantumult X 广告规则](https://github.com/blackmatrix7/ios_rule_script/blob/master/rewrite/QuantumultX/Advertising/Advertising.conf#L463)
