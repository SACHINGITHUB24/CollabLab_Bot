const Tgfancy = require('tgfancy')
const TelegramBot = require('node-telegram-bot-api')
const dotenv = require('dotenv').config()

const token = process.env.BOT_TOKEN

const bot = new Tgfancy(token,{
    polling: true,
    Tgfancy: {
        feature: true,
        cancellation: true
    }
})



bot.onText(/\/start/,async (MessageChannel,match) => {
    const chatid = MessageChannel.chat.id;

    bot.sendMessage(chatid,"Welcome to the CollabLab Bot ready to skiilup and Making projects live 🎉")
})

bot.onText(/\/update/, (msg) => {
    const chatid = msg.chat.id;

    bot.sendMessage(chatid,"Original Message").then((sent) => {
        setTimeout(() => {
            bot.editMessageText("1/4 User Joined", {
                chat_id: chatid,
                message_id: sent.message_id
            })
            bot.editMessageText("2/4 User Joined", {
                chat_id: chatid,
                message_id: sent.message_id
            })
            bot.editMessageText("3/4 User Joined", {
                chat_id: chatid,
                message_id: sent.message_id
            })
            bot.editMessageText("4/4 All user Joined Starting Lab", {
                chat_id: chatid,
                message_id: sent.message_id
            })
        },3000)
    })
})

bot.onText(/\/temp/, (msg) => {
    const chatid = msg.chat.id;

    bot.sendMessage(chatid,"This message will Deleted Soon")
    .then((sent) => {
        setTimeout(() => {
            bot.deleteMessage(chatid,sent.message_id);
        },5000)
    })
})


bot.onText(/\/button/, (msg) => {
    bot.sendMessage(msg.chat.id, "Click the Button", {
        reply_markup: {
            inline_keyboard: [
                [{text: "Press Me", callback_data: "pressed"}]
            ]
        }
    })

})

bot.on("callback_query", (query) => {
    bot.answerCallbackQuery(query.id, {
        text: "Joined lab Best of Luck for the Project"
    })
})

bot.onText(/\/polling/, (msg) => {

    const chatid = msg.chat.id;

    bot.sendPoll(
        chatid,
        "Which language do you like?",
        ["Python", "JavaScript", "C++"]
    );

});


bot.onText(/\/checkbot/, (msg) => {
    bot.getChat(msg.chat.id).then(console.log);
})

bot.onText(/\/role/, async (msg) => {
    const chatid = msg.chat.id;
    const userid = msg.from.id;

    const member = await bot.getChatMember(chatid,userid)

    bot.sendMessage(chatid, "Your Role: " + member.status)
    bot.sendMessage(userid, "Bots Role: " + bot.stats)
})

// bot.onText(/\/pin/, async (msg) => {
//     const chatid = msg.chat.id;

//     const sent = await TelegramBot.sendMessage(chatid,"Important Message")

//     bot.pinChatMessage(chatid,sent.message_id)
// })


// bot.onText(/\/invite/, async (msg) => {
//     const chatid = msg.chat.id;

//     const link = await botter.exportChatInviteLink(chatid);

//     bot.sendMessage(chatid, link)
// })


bot.onText(/\/invite/, async (msg) => {

    const chatid = msg.chat.id;

    try {

        const link = await bot.creates_join_request (chatid);

        bot.sendMessage(chatid, link);

    } catch (err) {

        bot.sendMessage(chatid, "Bot must be admin to create invite link");

    }

});



//New Invitation method

// //Menu Method
// bot.onText(/\/menu/, (msg) => {
//     const chatid = msg.chat.id;

//     bot.sendMessage(chatid, "Choose Option: ", {
//         reply_markup: {
//             inline_keyboard: [
//                 ["Join Session"]

//             ],
//             resize_keyboard: true
//         }
//     })
// })


// //create Queue

// let queue =[];


// //Detect Join Session

// bot.on("message", (msg) => {
//     const chatid = msg.chat.id;

//     if(msg.text === "Join Session"){
//         const userid = msg.from.id;
//         const username = msg.from.username;


//         queue.push({id: userid, username: username});

//         bot.sendMessage(chatid,"You Joined the Queue Wait for Players")

//         bot.sendMessage(chatid,"User Waiting: " +queue.length + "/4")



//         //Creating Teams

//         if(queue.length === 4){
//             const team = queue.splice(0,4)

//             team.forEach(user => {
//                 bot.sendMessage(user.id,"Your Session is Ready!\nTeam Members:\n"+ team.map(u => 
//                     "@"+u.name).join("\n")
//                        ));
//             });
//         }
//     }
// })




// Menu Method
bot.onText(/\/menu/, (msg) => {
    const chatid = msg.chat.id;

    bot.sendMessage(chatid, "Choose Option:", {
        reply_markup: {
            inline_keyboard: [
                [{ text: "Join Session", callback_data: "join_session" }]
            ]
        }
    });
});


// Create Queue
let queue = [];


// Detect Join Session
bot.on("callback_query", (query) => {

    const chatid = query.message.chat.id;
    const userid = query.from.id;
    const username = query.from.username;

    queue.push({ id: userid, username: username });

    bot.sendMessage(chatid, "You Joined the Queue. Wait for Players.");

    bot.sendMessage(chatid, "Users Waiting: " + queue.length + "/4");


    // Creating Teams
    if(queue.length === 4){

        const team = queue.splice(0,4);

        team.forEach(user => {

            bot.sendMessage(user.id,
                "Your Session is Ready!\nTeam Members:\n" +
                team.map(u => "@"+u.username).join("\n")
            );

        });
    }

});



bot.onText(/\/thinking/, (msg) => {
    const chatid = msg.chat.id;

    bot.sendChatAction(chatid, "Bot is Typing")

    setTimeout(() => {
        bot.sendMessage(chatid,"Done Thinking!")
    }, 5000)
})


bot.on("document", async (msg) => {
    const fileid = msg.document.file_id;

    const file  = await bot.getFile(fileid)
    
    bot.sendMessage(msg.chat.id,"File Path: " + file.file_path)
})



const sessions = {};

bot.onText(/\/create_session/, (msg) => {
    const chatId = msg.chat.id;

    const code = Math.random().toString(36).substring(2,8).toUpperCase();

    sessions[code] = {
        host: chatId,
        members: [chatId]
    };

    bot.sendMessage(chatId, `Session created!\nCode: ${code}`);
});

bot.onText(/\/joinnner (.+)/, (msg, match) => {
    const chatId = msg.chat.id;
    const code = match[1];

    if (sessions[code]) {
        sessions[code].members.push(chatId);
        bot.sendMessage(chatId, "You joined the session!");
    } else {
        bot.sendMessage(chatId, "Invalid session code");
    }

    

});


// bot.onText(/\/invitter/, async (msg) => {
//     const userid = msg.user.id;

//     const invite = await bot.createChatInviteLink(GROUP_ID)
// })



bot.on("message", async (msg) => {
    const chatid = msg.chat.id;

    console.log("User: ",msg.from.username);
    console.log("message: ",msg.text)
})




//All ready Soon Launching Bot Living 