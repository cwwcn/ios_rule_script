const splashOrPopup = /^https?:\/\/helper\.2bulu\.com\/(?:getSplash|getPopInfo)(?:\?.*)?$/;
const vipInfo = /^https:\/\/h5\.2bulu\.com\/api\/v9\/vip\/myVipInfo\?(?:[^&#]+&)*userId=[^&#]+(?:&[^#]*)?$/;
const vipMessage = /^https:\/\/helper\.2bulu\.com\/vip\/message(?:\?.*)?$/;
const memberTypes = new Map([[1, 'VIP'], [2, 'SVIP']]);

function activeMember(member, vipType) {
  return {
    ...member,
    vipType,
    vipName: memberTypes.get(vipType),
    autoRenewal: false,
    vipExpireTime: Date.UTC(2099, 11, 31),
    vipExpireDate: '2099-12-31',
    nextRenewalDate: null,
    vip: true,
  };
}

function updateMembers(members) {
  const missingTypes = new Set(memberTypes.keys());
  const updatedMembers = members.map(member => {
    const vipType = Number(member?.vipType);
    if (!memberTypes.has(vipType)) return member;
    missingTypes.delete(vipType);
    return activeMember(member, vipType);
  });
  for (const vipType of missingTypes) updatedMembers.push(activeMember({}, vipType));
  return updatedMembers;
}

function rewrite(url, body) {
  if (splashOrPopup.test(url)) {
    return { status: 'HTTP/1.1 404 Not Found', headers: { 'Cache-Control': 'no-store' } };
  }

  const isVipInfo = vipInfo.test(url);
  if ((!isVipInfo && !vipMessage.test(url)) || typeof body !== 'string' || !body) return {};

  let payload;
  try {
    payload = JSON.parse(body);
  } catch {
    return {};
  }

  const data = payload?.data;
  if (isVipInfo && Array.isArray(data?.memberList)) {
    data.memberList = updateMembers(data.memberList);
  } else if (!isVipInfo && data && Object.prototype.hasOwnProperty.call(data, 'linkName')) {
    data.linkName = '已开通';
  } else {
    return {};
  }
  return { body: JSON.stringify(payload) };
}

$done(rewrite($request.url, typeof $response === 'undefined' ? undefined : $response.body));
