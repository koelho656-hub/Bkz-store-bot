
require("dotenv").config();

const {
  Client,
  GatewayIntentBits,
  REST,
  Routes,
  SlashCommandBuilder,
  ChannelType,
  PermissionFlagsBits
} = require("discord.js");

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

const command = new SlashCommandBuilder()
  .setName("configurar")
  .setDescription("Configura os canais e cargos da BKZ STORE")
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator);

client.once("ready", async () => {
  console.log(`BKZ STORE online: ${client.user.tag}`);

  const rest = new REST({ version: "10" })
    .setToken(process.env.BOT_TOKEN);

  await rest.put(
    Routes.applicationGuildCommands(
      process.env.CLIENT_ID,
      process.env.GUILD_ID
    ),
    { body: [command.toJSON()] }
  );

  console.log("Comando /configurar registrado!");
});

client.on("interactionCreate", async interaction => {
  if (!interaction.isChatInputCommand()) return;
  if (interaction.commandName !== "configurar") return;

  await interaction.deferReply({ ephemeral: true });

  const guild = interaction.guild;

  const roles = [
    "👑 Dono",
    "🛡️ Administrador",
    "🔧 Suporte",
    "💎 Cliente"
  ];

  for (const name of roles) {
    if (!guild.roles.cache.some(r => r.name === name)) {
      await guild.roles.create({ name });
    }
  }

  const categories = {
    "📌 INFORMAÇÕES": [
      "📢・anúncios",
      "📜・regras"
    ],
    "🛒 LOJA DIGITAL": [
      "🛍️・produtos",
      "⭐・avaliações"
    ],
    "🎫 ATENDIMENTO": [
      "🎫・abrir-ticket",
      "🚨・denúncias"
    ],
    "💬 COMUNIDADE": [
      "💬・chat-geral"
    ]
  };

  for (const [categoryName, channels] of Object.entries(categories)) {
    let category = guild.channels.cache.find(
      c => c.name === categoryName &&
      c.type === ChannelType.GuildCategory
    );

    if (!category) {
      category = await guild.channels.create({
        name: categoryName,
        type: ChannelType.GuildCategory
      });
    }

    for (const channelName of channels) {
      const exists = guild.channels.cache.some(
        c => c.name === channelName &&
        c.parentId === category.id
      );

      if (!exists) {
        await guild.channels.create({
          name: channelName,
          type: ChannelType.GuildText,
          parent: category.id
        });
      }
    }
  }

  await interaction.editReply(
    "🔴 BKZ STORE configurada! Canais e cargos criados."
  );
});

client.login(process.env.BOT_TOKEN);
