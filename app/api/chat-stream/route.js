import { GoogleGenAI } from "@google/genai";
const apiKey=process.env.GEMINI_API_KEY;
if(!apiKey){
    throw new Error("GEMINI_KEY not present");
}
const ai=new GoogleGenAI({
    apiKey:process.env.GEMINI_KEY
});

export async function POST(request){
    try{
        const {message}=await request.json();
        const stream=await ai.models.generateContentStream(
            {
                model:"gemini-2.5-flash",
                contents:message
            });
            const encoder=new TextEncoder();
            const readable=new ReadableStream({
                async start(controller){
                    for await(const chunk of stream){
                    const content=chunk?.text || "";
                    if(content){
                        controller.enqueue(encoder.encode(`data: ${JSON.stringify({content})}\n\n`))
                    }
                    }
                    controller.close();
                }
            });
return new Response(readable,{
    header:{
        "Content-Type":"text/event-stream",
        "Cache-Control":"no-cache",
        "Connection":"keep-alive"
    }
})
    }catch(error){
        return Response.json({
            response:error.text
        },
    {
        status:500
    }
    );
    }
}
