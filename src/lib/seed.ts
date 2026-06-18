import { nanoid } from "nanoid";
import type { Brooch, Group, Member } from "@/types";

export function createSeed(): {
  groups: Group[];
  members: Member[];
  broochs: Brooch[];
} {
  const g1: Group = { id: nanoid(8), name: "山茶组", color: "#D97757" };
  const g2: Group = { id: nanoid(8), name: "苔藓组", color: "#7FB7A3" };
  const g3: Group = { id: nanoid(8), name: "麦穗组", color: "#E4B363" };

  const groups = [g1, g2, g3];

  const mk = (name: string, gid: string): Member => ({
    id: nanoid(8),
    name,
    groupId: gid,
  });

  const members: Member[] = [
    mk("林知夏", g1.id),
    mk("沈砚", g1.id),
    mk("乔晚", g1.id),
    mk("苏沐", g2.id),
    mk("纪言", g2.id),
    mk("白栎", g2.id),
    mk("许观潮", g3.id),
    mk("陶南", g3.id),
  ];

  const now = Date.now();
  const b = (
    name: string,
    fabric: string,
    stitch: string,
    accessoryCount: number,
    difficulty: Brooch["difficulty"],
    durationMinutes: number,
    demoNote: string,
    alternative: string,
    status: Brooch["status"],
    groupId: string | null,
    memberId: string | null,
  ): Brooch => ({
    id: nanoid(10),
    name,
    fabric,
    stitch,
    accessoryCount,
    difficulty,
    durationMinutes,
    demoNote,
    alternative,
    status,
    groupId,
    memberId,
    createdAt: now,
    updatedAt: now,
  });

  const broochs: Brooch[] = [
    b(
      "雾雪山茶",
      "羊毛毡",
      "锁边针 + 法式结",
      6,
      "进阶",
      45,
      "先固定花心，再分层缝合花瓣，注意层次错落。",
      "若毛毡过厚，可改用单层棉布叠加贴布。",
      "待示范",
      g1.id,
      members[0].id,
    ),
    b(
      "苔原小石",
      "棉麻",
      "藏针缝",
      3,
      "入门",
      25,
      "保持藏针缝间距 2mm，避免漏线。",
      "",
      "待准备",
      g2.id,
      members[3].id,
    ),
    b(
      "麦穗微风",
      "亚麻",
      "回针 + 链条针",
      8,
      "挑战",
      75,
      "麦芒走链条针，每节固定 4 针，需要全程示范。",
      "麦芒可替换为珠绣，颗粒感更强。",
      "制作中",
      g3.id,
      members[6].id,
    ),
    b(
      "夜航灯笼",
      "丝绒",
      "包边缝",
      4,
      "进阶",
      40,
      "灯笼底部需先填棉再封口。",
      "可用刺绣线缠绕替代流苏。",
      "需协助",
      g1.id,
      members[1].id,
    ),
    b(
      "蜜橘小灯",
      "雪纺",
      "卷边针",
      2,
      "入门",
      20,
      "卷边针注意拉力均匀。",
      "",
      "完成展示",
      g2.id,
      members[4].id,
    ),
    b(
      "落雪檐角",
      "羊毛毡",
      "锁边针 + 法式结",
      5,
      "挑战",
      80,
      "先固定花心，再分层缝合花瓣，注意层次错落。",
      "可拆分成两个胸针组合。",
      "待示范",
      g1.id,
      members[2].id,
    ),
    b(
      "潮汐贝壳",
      "棉布",
      "贴布缝",
      7,
      "进阶",
      50,
      "贝壳纹理需用浅色绣线提亮。",
      "可使用纸样转印简化绘制。",
      "制作中",
      g3.id,
      members[7].id,
    ),
    b(
      "野莓集",
      "羊毛毡",
      "缠绕针",
      2,
      "入门",
      30,
      "莓粒采用法式结堆叠。",
      "可用珠子替代法式结。",
      "待准备",
      g2.id,
      members[5].id,
    ),
  ];

  return { groups, members, broochs };
}
