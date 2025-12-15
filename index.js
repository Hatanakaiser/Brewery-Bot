const express = require('express');
const app = express();

require('dotenv').config(); // .envファイルを読み込む
const { Client, GatewayIntentBits, Partials } = require('discord.js');

// Botの初期設定（権限の指定）
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildMessageReactions, // リアクション検知
        GatewayIntentBits.GuildMembers,          // メンバー管理（ロール付与）
    ],
    partials: [Partials.Message, Partials.Channel, Partials.Reaction], // 過去のメッセージへの反応も拾う設定
});

// ==========================================
// ▼ ここをあなたのサーバーの情報に書き換える
// ==========================================
const TARGET_MESSAGE_ID = '1448931059340284004'; 
const ROLE_ID = '1448896697018093578'; 
const WELCOME_CHANNEL_ID = '1437699463463305218';
// ==========================================

// Botが起動した時の処理
client.once('ready', () => {
    console.log(`準備完了！${client.user.tag} がログインしました。`);
    console.log('リアクション待機中...');
});

// リアクションが付いた時の処理
client.on('messageReactionAdd', async (reaction, user) => {
    // 1. Bot自身のリアクションは無視
    if (user.bot) return;

    // 2. 読み込みきれていない情報（Partials）があれば取得する
    if (reaction.partial) {
        try {
            await reaction.fetch();
        } catch (error) {
            console.error('メッセージ取得エラー:', error);
            return;
        }
    }

    // 3. 対象のメッセージ かつ スタンプが指定のものか（今回はスタンプの種類は何でもOKにしています）
if (reaction.message.id === TARGET_MESSAGE_ID && reaction.emoji.name === '🍻') {
        console.log(`${user.tag} がリアクションしました！`);

        const guild = reaction.message.guild;
        try {
            // ユーザー情報を取得してロールを付与
            const member = await guild.members.fetch(user.id);
            await member.roles.add(ROLE_ID);
            console.log(`>> ${user.tag} にロールを付与しました！`);

            // ▼▼▼【追加】ウェルカムメッセージ送信処理 ▼▼▼
            const channel = guild.channels.cache.get(WELCOME_CHANNEL_ID);
            if (channel) {
                // <@ユーザーID> と書くとメンションになります
                channel.send(`いらっしゃいませ <@${user.id}> さん！🍺\nルールを守って楽しく過ごしてくださいね💞`);
            }
            // ▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲

        } catch (error) {
            console.error('エラーが発生しました:', error);
        }
    }
});

// ログイン実行
client.login(process.env.DISCORD_TOKEN);

// ====== 以下、ExpressでWebサーバーを立てるコード ======
app.get('/', (req, res) => {
    res.send('Bot is active!'); // ブラウザでアクセスした時に表示される文字
});

// Renderなどのクラウド側指定のポート、なければ3000番を使う
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Web Server is running on port ${PORT}`);
});