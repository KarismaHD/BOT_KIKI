require('dotenv').config();

const { Client, GatewayIntentBits, EmbedBuilder } = require('discord.js');
const axios = require('axios');
const fs = require("fs");

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

// ================= SERVER =================
const SERVERS = [
    { name: "LAST PARADISE ROLEPLAY INDONESIA",      code: "LP", serverId: "eql83a" },
    { name: "PROJECT ZERØ",                          code: "PZ", serverId: "jygd5m" },
    { name: "KISAH NUSANTARA ROLEPLAY INDONESIA",    code: "KN", serverId: "jj9zx4" },
    { name: "SOLARIS ROLEPLAY",                      code: "SR", serverId: "da5dzj" },
    { name: "ORIGAMI ROLEPLAY",                      code: "OR", serverId: "plj9dy" },
    { name: "MEMORIS ROLEPLAY",                      code: "MR", serverId: "lk6x85" },
    { name: "KOTAKITA ROLEPLAY INDONESIA",           code: "KK", serverId: "r35px8" },
    { name: "Satu Mimpi ROLEPLAY INDONESIA",         code: "SM", serverId: "3e3gdb" },
    { name: "IME ROLEPLAY INDONESIA",                code: "IME",serverId: "zrvmg4" },
    { name: "BEDA ALAM ROLEPLAY",                    code: "BA", serverId: "amavek" }
];

// ================= PREMIUM =================
function getPremium() {
    return JSON.parse(
        fs.readFileSync("./premium.json", "utf8")
    );
}

function savePremium(data) {
    fs.writeFileSync(
        "./premium.json",
        JSON.stringify(data, null, 2)
    );
}

// cek masih aktif atau tidak
function isPremium(serverId) {
    const data = getPremium();

    const found = data.servers.find(
        s => s.id === serverId
    );

    if (!found) return false;

    // cek expired
    if (Date.now() > found.expiresAt) {

        // auto hapus premium yang habis
        data.servers =
        data.servers.filter(
            s => s.id !== serverId
        );

        savePremium(data);

        return false;
    }

    return true;
}

// ================= PING ICON =================
function getPingIcon(ping){
    if(ping<=60) return "🟢";
    if(ping<=120) return "🟡";
    return "🔴";
}

// ================= FETCH =================
async function fetchServer(serverId){
    try{

        const res=await axios.get(
            `https://servers-frontend.fivem.net/api/servers/single/${serverId}`,
            {timeout:7000}
        );

        const data=res?.data?.Data;

        if(!data) throw new Error();

        return{
            status:"online",
            players:data.players||[]
        };

    }catch{
        return{
            status:"offline",
            players:[]
        };
    }
}

// ================= FORMAT =================
function formatRow(p){

    const id=String(
        p.id ?? 0
    ).padStart(4," ");

    const name=(p.name || "Unknown")
    .slice(0,20)
    .padEnd(20," ");

    const ping=p.ping ?? 0;

    return `${id} │ ${name} │ ${getPingIcon(ping)} ${ping}ms`;
}

// ================= SPLIT =================
function splitLines(lines,size=15){

    const arr=[];

    for(
        let i=0;
        i<lines.length;
        i+=size
    ){
        arr.push(
            lines.slice(
                i,
                i+size
            )
        );
    }

    return arr;
}

// ================= READY =================
client.once("ready",()=>{

    console.log(
        `✅ Bot online: ${client.user.tag}`
    );

});

// ================= AUTO CHECK PREMIUM =================

setInterval(async()=>{

const data=getPremium();

for(const s of data.servers){

if(
Date.now() >
s.expiresAt
){

try{

const guild=
client.guilds.cache.get(
s.id
);

if(guild){

const channel=
guild.systemChannel ||
guild.channels.cache
.find(
c=>
c.isTextBased?.()
);

if(channel){

const embed=
new EmbedBuilder()
.setColor(0xff0000)
.setTitle(
"❌ PREMIUM EXPIRED"
)
.setDescription(

`━━━━━━━━━━━━━━━━━━
💎 MASA PREMIUM HABIS
━━━━━━━━━━━━━━━━━━

⚠️ Premium server
telah berakhir

🔒 Semua fitur premium
dikunci otomatis

Gunakan:
!info

untuk aktivasi ulang

━━━━━━━━━━━━━━━━━━`
)
.setTimestamp();

channel.send({
embeds:[embed]
});

}

}

}catch(err){

console.log(
"gagal kirim notif:",
err
);

}

// hapus premium
data.servers=
data.servers.filter(
x=>x.id!==s.id
);

savePremium(data);

}

}

},5000);

// ================= MESSAGE =================
client.on("messageCreate", async(message) => {
if(message.author.bot) return;

const args=
message.content
.trim()
.split(/\s+/);

const cmd=
args[0]
?.toLowerCase();

// ================= MESSAGE INFO =================
if (cmd === "!info") {

// 🔒 premium check
        if (!isPremium(message.guild.id)) {

    const embed = new EmbedBuilder()
        .setColor(0xff3b3b)
        .setTitle("🔒 PREMIUM REQUIRED")
        .setDescription(
`━━━━━━━━━━━━━━━━━━━━━━
💎 SERVER STATUS
━━━━━━━━━━━━━━━━━━━━━━

💎 Server ini belum premium

📌 Fitur terkunci:
• !allplayer
• !player
• !cek
• !info

━━━━━━━━━━━━━━━━━━━━━━
💡 INFO
━━━━━━━━━━━━━━━━━━━━━━

Premium diperlukan untuk:
• Akses realtime player
• Tracking server FiveM
• Dashboard analytics

━━━━━━━━━━━━━━━━━━━━━━
💳 AKTIVASI
━━━━━━━━━━━━━━━━━━━━━━

Scan QR di bawah untuk aktivasi premium
atau hubungi admin bot

━━━━━━━━━━━━━━━━━━━━━━`)
        .setImage("https://media.discordapp.net/attachments/1502877830906642473/1504743149765922817/qr.png?ex=6a0818c3&is=6a06c743&hm=08eb65c0d81e2e0bdf270e5e5f30769645a9d889b0eea6839083cfe2e7e29f65&=&format=webp&quality=lossless&width=681&height=960")
        .setFooter({ text: "Premium System • Kala" })
        .setTimestamp();

    return message.channel.send({ embeds: [embed] });
}

    const data = getPremium();

    const guildId = message.guild.id;

    const premium = data.servers.find(s => s.id === guildId);

    let statusText = "🟢 ACTIVE";
    if (!premium) statusText = "🔴 NOT FOUND";

    const serverList = SERVERS
        .map(s => `🏙️ ${s.name} (${s.code})`)
        .join("\n");

    const embed = new EmbedBuilder()
        .setColor(0x2bffb3)
        .setTitle("🌐 BOT DASHBOARD")
        .setDescription(
`🏙️ **SERVER TERDAFTAR**
${serverList}

━━━━━━━━━━━━━━━━━━

💎 **PREMIUM STATUS**
${statusText}

━━━━━━━━━━━━━━━━━━

⚙️ **FITUR BOT**
📊 !allplayer <Nama Kota> → semua player server <Nama Kota>
🔎 !player <Nama Kota> <Inisial/Passport> → cari player (nama)
⏳ !cek → sisa premium server
⚙️ !Info → Cek fitur
🧹 !Clear <Jumlah> → Hapus Pesan 
📡 realtime data dari FiveM API
🧠 auto sorting & ping indicator

━━━━━━━━━━━━━━━━━━

🚀 **STATUS SYSTEM**
Bot berjalan normal
Latency real-time tracking aktif`)
        .setFooter({ text: "City Dashboard System" })
        .setTimestamp();

    return message.channel.send({ embeds: [embed] });
}

// ================= Clear =================
if (cmd === "!clear") {

    // cek permission Discord
    if (!message.member.permissions.has("ManageMessages")) {
        return message.reply("❌ Kamu tidak punya izin (Manage Messages)");
    }

    const amount = parseInt(args[1]);

    if (!amount || amount <= 0) {
        return message.reply("Format: !clear 10");
    }

    if (amount > 100) {
        return message.reply("❌ Maksimal 100 pesan");
    }

    try {
        const deleted = await message.channel.bulkDelete(amount, true);

        const msg = await message.channel.send(
            `🧹 ${deleted.size} pesan berhasil dihapus`
        );

        setTimeout(() => msg.delete().catch(() => {}), 3000);

    } catch (err) {
        return message.reply("❌ Gagal menghapus pesan (mungkin sudah >14 hari)");
    }
}
// ================= MESSAGE CEK =================
if (cmd === "!cek") {

    const data = getPremium();
    const guildId = message.guild.id;

    const premium = data.servers.find(s => s.id === guildId);

    if (!premium) {

const embed = new EmbedBuilder()
.setColor(0xff3b3b)
.setTitle("🔒 PREMIUM REQUIRED")
.setDescription(
`━━━━━━━━━━━━━━━━━━
💎 SERVER STATUS
━━━━━━━━━━━━━━━━━━

❌ Server ini belum premium

📌 AKSES TERKUNCI
• !allplayer
• !player
• !cek

━━━━━━━━━━━━━━━━━━

💡 Gunakan:
!info

untuk melihat cara aktivasi

━━━━━━━━━━━━━━━━━━`
)
.setFooter({
text:"Premium System"
})
.setTimestamp();

return message.channel.send({
embeds:[embed]
});

}

    const now = Date.now();
    const isLifetime =
premium.expiresAt >
new Date("2099-01-01").getTime();

if(isLifetime){

const embed =
new EmbedBuilder()
.setColor(0x00ff99)
.setTitle("♾️ PREMIUM LIFETIME")
.setDescription(
`🌐 SERVER ID
\`${guildId}\`

📊 STATUS
🟢 ACTIVE

⏳ MASA AKTIF
♾️ Lifetime

🏢 INFO
Premium permanen aktif`
)
.setTimestamp();

return message.channel.send({
embeds:[embed]
});

}

const diff =
premium.expiresAt - now;

    if (diff <= 0) {
        data.servers = data.servers.filter(s => s.id !== guildId);
        savePremium(data);

        return message.reply("❌ Premium sudah habis");
    }

    // hitung waktu
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    // status kota / indikator
    let status = "🟢 ACTIVE";
    if (days <= 3) status = "🟡 EXPIRING SOON";
    if (days <= 1) status = "🔴 CRITICAL";

    const embed = new EmbedBuilder()
        .setColor(
            status.includes("🟢") ? 0x00ff99 :
            status.includes("🟡") ? 0xffcc00 :
            0xff0000
        )
        .setTitle("🏙️ PREMIUM STATUS PANEL")
        .setDescription(
`🌐 **SERVER ID**
\`${guildId}\`

📊 **STATUS**
${status}

⏳ **SISA WAKTU**
🗓️ ${days} hari
⏰ ${hours} jam
⏱️ ${minutes} menit
⌛ ${seconds} detik

🏢 **INFO**
Premium aktif untuk server ini
Semua fitur unlocked
`)
        .setFooter({ text: "Premium System •" })
        .setTimestamp();

    return message.channel.send({ embeds: [embed] });
}

// ================= OWNER PREMIUM =================
if (cmd === "!aktifkan") {

    const OWNER = "1074679599855845406";
    if (message.author.id !== OWNER) return;

    const guildId = args[1];
    const type = args[2];

    if (!guildId || !type) {
        return message.reply(
`Format:
!aktifkan SERVERID test
!aktifkan SERVERID 30s
!aktifkan SERVERID 7d
!aktifkan SERVERID 30d
!aktifkan SERVERID lifetime`
        );
    }

    let expiresAt;
let status;

// mode test
if(type === "30s"){

    expiresAt =
    Date.now() + 30000;

    status="🧪 TEST 30 DETIK";
}

else if(type === "test"){

    expiresAt =
    Date.now() + 60000;

    status="🧪 TEST 1 MENIT";
}

else if(type==="7d"){

    expiresAt=
    Date.now() +
    (7*24*60*60*1000);

    status="⏳ 7 Hari";
}

else if(type==="30d"){

    expiresAt=
    Date.now() +
    (30*24*60*60*1000);

    status="⏳ 30 Hari";
}

else if(type==="lifetime"){

    expiresAt=
    9999999999999;

    status="♾️ Lifetime";
}

else{

return message.reply(
"Pilih:\n30s / test / 7d / 30d / lifetime"
);

}

    const data = getPremium();

    const existing =
    data.servers.find(
        s => s.id === guildId
    );

    if (existing) {

        existing.expiresAt =
        expiresAt;

    } else {

        data.servers.push({
            id: guildId,
            expiresAt
        });

    }

    savePremium(data);

    const premiumType =
type === "lifetime"
? "♾️ Lifetime"
: status;

const embed = new EmbedBuilder()
.setColor(0x00ff99)
.setTitle("✅ PREMIUM ACTIVATED")
.setDescription(
`━━━━━━━━━━━━━━━━━━
💎 AKTIVASI BERHASIL
━━━━━━━━━━━━━━━━━━

🌐 SERVER ID
\`${guildId}\`

📦 PAKET
${premiumType}

🟢 STATUS
ACTIVE

━━━━━━━━━━━━━━━━━━`
)
.setTimestamp();

return message.channel.send({
embeds:[embed]
});

}
// ================= OWNER REVOKE PREMIUM =================
if (cmd === "!nonaktifkan") {

    const OWNER = "1074679599855845406";
    if (message.author.id !== OWNER) return;

    const guildId = args[1];

    if (!guildId) {
        return message.reply("Format:\n!nonaktifkan SERVERID");
    }

    const data = getPremium();

    data.servers = data.servers.filter(s => s.id !== guildId);

    savePremium(data);

    const embed = new EmbedBuilder()
.setColor(0xff3b3b)
.setTitle("❌ PREMIUM DISABLED")
.setDescription(
`━━━━━━━━━━━━━━━━━━
🔒 PREMIUM DINONAKTIFKAN
━━━━━━━━━━━━━━━━━━

🌐 SERVER ID
\`${guildId}\`

📊 STATUS
🔴 INACTIVE

⚠️ AKSI
Akses premium dicabut
Semua fitur premium dikunci

━━━━━━━━━━━━━━━━━━
Server kembali ke mode normal
━━━━━━━━━━━━━━━━━━`
)
.setFooter({
text: `Owner: ${message.author.username}`
})
.setTimestamp();

return message.channel.send({
embeds:[embed]
});

}

// ================= !server =================
if (cmd === "!server") {

    const OWNER = "1074679599855845406";
    if (message.author.id !== OWNER) return;

    const data = getPremium();
    const now = Date.now();

    if (!data.servers.length) {
        return message.reply("❌ Tidak ada server premium aktif");
    }

    const list = data.servers.map(s => {

        const guild = client.guilds.cache.get(s.id);
        const name = guild ? guild.name : "Unknown Server";

        const isLifetime = s.expiresAt > 999999999999;

        let status;
        let timeLeft;

        if (isLifetime) {
            status = "♾️ LIFETIME";
            timeLeft = "Permanent";
        } else {

            const diff = s.expiresAt - now;

            if (diff <= 0) {
                status = "🔴 EXPIRED";
                timeLeft = "Expired";
            } else {

                const days = Math.floor(diff / (1000 * 60 * 60 * 24));
                const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);

                status =
                    days > 3 ? "🟢 ACTIVE" :
                    days > 1 ? "🟡 SOON EXPIRE" :
                    "🔴 CRITICAL";

                timeLeft = `${days} days ${hours} hours`;
            }
        }

        return `🏙️ **${name}**
🆔 \`${s.id}\`
📊 Status: ${status}
⏳ Sisa: ${timeLeft}`;

    }).join("\n\n━━━━━━━━━━━━━━━━━━━━━━\n\n");

    const embed = new EmbedBuilder()
        .setColor(0x00ff99)
        .setTitle("📊 PREMIUM SERVER PANEL")
        .setDescription(
`👑 OWNER DASHBOARD

━━━━━━━━━━━━━━━━━━

${list}

━━━━━━━━━━━━━━━━━━

📡 Total Server: ${data.servers.length}
🕒 Update: Live`
        )
        .setFooter({ text: "Premium System Panel" })
        .setTimestamp();

    return message.channel.send({ embeds: [embed]
});
}

// ================= ALLPLAYER =================
if(cmd==="!allplayer"){

if (!isPremium(message.guild.id)) {

const embed = new EmbedBuilder()
.setColor(0xff3b3b)
.setTitle("🔒 PREMIUM REQUIRED")
.setDescription(
`━━━━━━━━━━━━━━━━━━
💎 SERVER STATUS
━━━━━━━━━━━━━━━━━━

❌ Server ini belum premium

📌 AKSES TERKUNCI
• !allplayer
• !player
• !cek

━━━━━━━━━━━━━━━━━━

💡 Gunakan:
!info

untuk melihat cara aktivasi

━━━━━━━━━━━━━━━━━━`
)
.setFooter({
text:"Premium System"
})
.setTimestamp();

return message.channel.send({
embeds:[embed]
});

}

const code = args[1];

if(!code){
return message.reply(
"Format:\n!allplayer LP"
);
}

const server=
SERVERS.find(
s=>
s.code.toLowerCase()
===
code.toLowerCase()
);

if(!server){
return message.reply(
"❌ Server tidak ditemukan"
);
}

try{

const loadingMsg =
await message.channel.send(
"⏳ Mengambil data server..."
);

const data=
await fetchServer(
server.serverId
);

// hapus loading
await loadingMsg
.delete()
.catch(()=>{});

console.log(
`${server.name} =>`,
data.status
);

if(
!data ||
data.status==="offline"
){

const embed =
new EmbedBuilder()
.setColor(0xff0000)
.setTitle("🔴 SERVER OFFLINE")
.setDescription(
`🌐 ${server.name}

❌ Server sedang offline
atau API FiveM tidak merespon

🆔 ${server.serverId}`
)
.setTimestamp();

return message.channel.send({
embeds:[embed]
});

}

const players=
data.players.sort(
(a,b)=>
(a.name||"")
.localeCompare(
b.name||"")
);

if(players.length===0){

return message.reply(
"⚠️ Server online tapi player kosong"
);

}

const rows=
players.map(formatRow);

const pages=
splitLines(rows);

for(
let i=0;
i<pages.length;
i++
){

const embed=
new EmbedBuilder()

.setColor(
0x00ff99
)

.setTitle(
`🌐 ${server.name}`
)

.setDescription(

`👥 Total : ${players.length}
📄 Page ${i+1}/${pages.length}

\`\`\`
ID   │ NAME                 │ PING
─────┼──────────────────────┼────────
${pages[i].join("\n")}
\`\`\`
`
)

.setFooter({
text:"Live Player Tracker"
})

.setTimestamp();

await message.channel.send({
embeds:[embed]
});

}

}catch(err){

console.log(err);

return message.reply(
"❌ Gagal mengambil data server"
);

}

return;
}

// ================= PLAYER =================
if(cmd==="!player"){

    if (!isPremium(message.guild.id)) {

const embed = new EmbedBuilder()
.setColor(0xff3b3b)
.setTitle("🔒 PREMIUM REQUIRED")
.setDescription(
`━━━━━━━━━━━━━━━━━━
💎 SERVER STATUS
━━━━━━━━━━━━━━━━━━

❌ Server ini belum premium

📌 AKSES TERKUNCI
• !allplayer
• !player
• !cek

━━━━━━━━━━━━━━━━━━

💡 Gunakan:
!info

untuk melihat cara aktivasi

━━━━━━━━━━━━━━━━━━`
)
.setFooter({
text:"Premium System"
})
.setTimestamp();

return message.channel.send({
embeds:[embed]
});

}

const code=args[1];

const keyword=
args
.slice(2)
.join(" ")
.toLowerCase();

if(
!code ||
!keyword
){
return message.reply(
"!player LP nama"
);
}

const server=
SERVERS.find(
s=>
s.code
.toLowerCase()
===
code
.toLowerCase()
);

if(!server){

return message.reply(
"Server tidak ditemukan"
);

}

const data=
await fetchServer(
server.serverId
);

const found = data.players
    .filter(p => {
        const name = (p.name || "").toLowerCase();
        const id = String(p.id ?? "");

        // ===== MODE SEARCH ID =====
        if (/^\d+$/.test(keyword)) {
            return id === keyword; // bisa ganti includes kalau mau longgar
        }

        // ===== MODE SEARCH NAMA =====
        const cleanName = name.replace(/[^a-z0-9]/gi, " ");
        const cleanKeyword = keyword.replace(/[^a-z0-9]/gi, " ").trim();

        return cleanName.includes(cleanKeyword);
    })
    .slice(0, 25);

if(
!found.length
){
return message.reply(
"❌ Player tidak ditemukan"
);
}

const list=
found
.map(
formatRow
)
.join(
"\n"
);

const embed=
new EmbedBuilder()

.setColor(
0x0099ff
)

.setTitle(
"🔎 PLAYER SEARCH"
)

.setDescription(

`🌐 ${server.name}
🔍 ${keyword}
👥 ${found.length}

\`\`\`
ID   │ NAME                 │ PING
─────┼──────────────────────┼────────
${list}
\`\`\`
`
)

.setFooter({
text:
"Player Finder"
})

.setTimestamp();

return message.channel.send({
embeds:[embed]
});

}

});

client.login(process.env.TOKEN);