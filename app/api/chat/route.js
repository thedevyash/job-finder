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
        const resp=await ai.models.generateContent(
            {
                model:"gemini-2.5-flash",
                contents:message
            }
        );
        return Response.json({
            response:resp.text
        });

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
