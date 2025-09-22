let prompt= document.querySelector("#prompt");
let chatContainer= document.querySelector(".chat-container");
let imagebtn  = document.querySelector("#image");
let image  = document.querySelector("#image img");
let imageinput = document.querySelector("#image input");
let submitBtn= document.querySelector("#submit");


const Api_Url ="https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=AIzaSyC2JyZqkPq8ndNCePw-5M7URaguiYjAm7s";
let user = {
    message: null,
    file:{
        mime_type:null,
        data: null
    }
}

async function generateResponse(aiChatBox) {
    let RequestOption = {
        method: "POST",
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            "contents": [
                {
                    "parts": [
                        {
                            "text": user.message
                        },(user.file.data ? [{
                            "inline_data" : user.file
                        }]: [] )
                    ]
                }
            ]
        })
    }

    try {
        let response = await fetch(Api_Url, RequestOption);
        let data = await response.json();

        console.log(data);

        // Extract AI response
        let apiResponse = data.candidates?.[0]?.content?.parts?.[0]?.text || "No response from AI.";

        // Update aiChatBox's inner HTML
        aiChatBox.querySelector(".ai-chat-area").innerHTML = apiResponse;

    } catch (error) {
        console.log("Error", error);
        aiChatBox.querySelector(".ai-chat-area").innerHTML = "⚠️ Error occurred while generating response.";
    }
    finally{
        chatContainer.scrollTop = chatContainer.scrollHeight;
         image.src = `img.svg`;
        image.classList.remove("choose");
        user.file = {};
    }
}

function createChatBox(html, classes){
    let div = document.createElement("div");
    div.innerHTML = html;
    div.classList.add(classes);
    return div;
}

function handlechatResponse(userMessage){
    user.message = userMessage;    
    let html = `<img src="user-image.jpg" alt="" id="userImage" width="8%">
             <div class="user-chat-area">
             ${user.message}
             ${user.file.data ? `<img src="data:${user.file.mime_type};base64,${user.file.data}" class="chooseImg " alt="User Image" style="max-width: 200px; display: block; margin-top: 10px;">` : ""}
             </div>`
             prompt.value = "";
            let userChatBox= createChatBox(html, "user-chat-box");
             chatContainer.appendChild(userChatBox);
             chatContainer.scrollTop = chatContainer.scrollHeight;


             setTimeout(() => {
                let html = ` <div class="ai-chat-box">
            <img src="ai-image.jpg" alt="" id="aiImage" width="10%">
            <div class="ai-chat-area">
             <img src="loading-image2.webp" alt="" class="load" width="30px">
            </div>`
            let aiChatBox= createChatBox(html, "ai-chat-box");
            chatContainer.appendChild(aiChatBox);
             generateResponse(aiChatBox);
             },600);
            
}


prompt.addEventListener("keydown", function(event) {

   if (event.key === "Enter") {
         handlechatResponse(prompt.value);

   }
});

submitBtn.addEventListener("click", function() {
    if(prompt.value.trim() !== ""){
         handlechatResponse(prompt.value);
    }
    else{
       alert("Please enter a valid message.");
    }
 });

imageinput.addEventListener("change", function() {
   const file = this.files[0];
   if(file.type.startsWith('image/')){
      const reader = new FileReader();
      reader.onloadend = (e) => {
        let base64string = e.target.result.split(',')[1];
        user.file.mime_type = file.type;
        user.file.data = base64string;
        image.src = `data:${user.file.mime_type};base64,${user.file.data}`;
        image.classList.add("choose")
      }
    reader.readAsDataURL(file);
   }
    
});


imagebtn.addEventListener("click",() => {
   imageinput.click();
});