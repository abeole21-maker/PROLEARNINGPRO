import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export async function POST(request: NextRequest) {
    try {
        const { title, category } = await request.json();

        if (!title) {
            return NextResponse.json({ error: 'Title is required' }, { status: 400 });
        }

        const prompt = `You are an Expert Knowledge Architect.
        The user wants to learn: "${title}" (Category: ${category || 'General'}).

        Create a structured learning plan for this specific skill.
        
        REQUIREMENTS:
        1.  Provide a **comprehensive** list of actionable milestones (sub-items) to fully master this skill (do NOT limit to just 3-5).
        2.  **CRITICAL**: For EACH milestone task, you MUST provide exactly 2 specific learning resources:
            - **1 YouTube Video**: Use a specific search query link. Format: "https://www.youtube.com/results?search_query=Task+Name+Tutorial"
            - **1 Article/Guide**: Use a specific Google search link. Format: "https://www.google.com/search?q=Task+Name+Guide"
        3.  Provide 2-3 high-quality **general** learning resources for the whole skill.

        Return ONLY a valid JSON object with this exact structure:
        {
            "subItems": [
                {
                    "text": "Milestone Task", 
                    "resources": [
                        {"title": "Video Tutorial", "url": "...", "type": "video"},
                        {"title": "Article Guide", "url": "...", "type": "article"}
                    ]
                }
            ],
            "resources": [{"title": "Course Name", "url": "...", "type": "course"}]
        }`;

        const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        // Clean markdown code blocks if present
        const jsonStr = text.replace(/```json\n?|\n?```/g, '').trim();
        const data = JSON.parse(jsonStr);

        return NextResponse.json(data);
    } catch (error) {
        console.error('Error in enrich API:', error);
        return NextResponse.json(
            { error: 'Failed to generate learning plan' },
            { status: 500 }
        );
    }
}
