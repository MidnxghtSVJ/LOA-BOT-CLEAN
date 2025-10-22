require('dotenv').config();

const { Client, GatewayIntentBits } = require('discord.js');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildMessageReactions,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.MessageContent
    ]
});

// ==== CONFIGURE YOUR SETTINGS HERE ====
const TOKEN = process.env.BOT_TOKEN;

const TARGET_CHANNEL_ID = '1413824662218997852';    // Channel where reactions trigger
const ROLE_ID = '1415346290199625968';         // Role to add/remove
// ======================================

// Custom emoji → action map
// The key is the emoji's *name* (the text part before the ID)
const emojiRoleMap = {
    'LOAEND': { addRole: true, nickname: 'LOA | {username}' },
    'approved~1': { addRole: false, nickname: null }
};

client.on('messageReactionAdd', async (reaction, user) => {
    if (user.bot) return;
    if (reaction.partial) await reaction.fetch();
    if (reaction.message.channel.id !== TARGET_CHANNEL_ID) return;

    const emojiName = reaction.emoji.name;
    const data = emojiRoleMap[emojiName];
    if (!data) return;

    const member = await reaction.message.guild.members.fetch(user.id);

    // Add role & nickname if this emoji means "add"
    if (data.addRole) {
        await member.roles.add(ROLE_ID).catch(console.error);
        if (data.nickname) {
            const newNick = data.nickname.replace('{username}', member.user.username);
            await member.setNickname(newNick).catch(console.error);
        }
    }

    // If this emoji means "remove", remove role & reset nickname
    if (data.addRole === false) {
        await member.roles.remove(ROLE_ID).catch(console.error);
        await member.setNickname(null).catch(console.error);
    }
});

client.on('messageReactionRemove', async (reaction, user) => {
    if (user.bot) return;
    if (reaction.partial) await reaction.fetch();
    if (reaction.message.channel.id !== TARGET_CHANNEL_ID) return;

    // Optional: you could also mirror behavior on remove if you want
});

client.login(TOKEN);


