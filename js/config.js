window.SMC_CONFIG = {
    store: {
        name: "JeeraMC",
        shortLogo: "JMC",
        javaIp: "play.jeeramc.new.tg",
        bedrockIp: "play.jeeramc.new.tg",
        bedrockPort: "19106",
        discordUrl: "https://discord.gg/EBJGECCgW9",
        supportEmail: "support.jeeramc@gmail.com",
        heroRedirect: {
            badge: "Quick Redirect",
            title: "JeeraMC Store",
            subtitle: "Ranks, Stars & Crates →",
            url: "#/store"
        },
        customLogo: "assets/logo.png",
        customBanner: "assets/spawn-castle.jpg",
        footerTagline: "A cozy survival network built for Java & Bedrock players worldwide.",
        copyrightText: "© 2026 JeeraMC Network. All rights reserved. Not affiliated with Mojang AB or Microsoft.",
        currency: "INR",
        themeColors: {
            skyTop: "#3DA6EC",
            cyan: "#00E5FF",
            pageBg: "#EDF7FF",
            ink: "#0B1B32"
        },
        currencies: {
            INR: { symbol: "₹", rate: 1.00 },
            USD: { symbol: "$", rate: 0.012 },
            EUR: { symbol: "€", rate: 0.011 },
            GBP: { symbol: "£", rate: 0.0095 },
            CAD: { symbol: "CA$", rate: 0.016 },
            AUD: { symbol: "A$", rate: 0.018 }
        }
    },
    adminAuth: {
        username: "admin",
        salt: "jmc_9f3a7c2e1b84d056",
        passwordHash: "7584a2ea8bf7277c37439e525953de9a8a90b315e7104c8e1b936a05c82b9ad1"
    },
    adminUsers: [
        { username: "admin", email: "support.jeeramc@gmail.com", salt: "jmc_9f3a7c2e1b84d056", passwordHash: "7584a2ea8bf7277c37439e525953de9a8a90b315e7104c8e1b936a05c82b9ad1", createdAt: "2026-12-10" }
    ],
    emailJs: {
        serviceId: "service_5oz61pt",
        templateId: "template_5v7q7zk",
        publicKey: "vqsB4FeYYHIxneLjO"
    },
    cloudApi: {
        url: "https://jeeramc-api.jeeramc.workers.dev"
    }
};
