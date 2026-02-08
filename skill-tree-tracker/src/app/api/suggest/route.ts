import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

// Helper function to wait
const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export async function POST(request: NextRequest) {
    try {
        const { nodes, focusNode } = await request.json();

        // Build context from existing skills
        const skillContext = nodes
            .filter((node: any) => !node.data.isAISuggestion)
            .map((node: any) => `- ${node.data.title} (${node.data.mastery}, ${node.data.progress}% complete)`)
            .join('\n');

        // Handle empty skill tree
        if (!skillContext || skillContext.trim() === '') {
            return NextResponse.json({
                suggestions: [
                    {
                        title: "JavaScript Basics",
                        category: "Programming",
                        subItems: [{ text: "Learn Variables & Data Types" }, { text: "Understand Functions" }, { text: "DOM Manipulation" }],
                        resources: [
                            { title: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript", type: "documentation" },
                            { title: "JavaScript Crash Course (YouTube)", url: "https://www.youtube.com/results?search_query=javascript+crash+course", type: "video" }
                        ]
                    },
                    {
                        title: "HTML & CSS",
                        category: "Web Development",
                        subItems: [{ text: "Build a semantic HTML page" }, { text: "Style with Flexbox" }, { text: "Create a Responsive Layout" }],
                        resources: [
                            { title: "web.dev", url: "https://web.dev/learn/css/", type: "course" },
                            { title: "CSS Flexbox Tutorial (YouTube)", url: "https://www.youtube.com/results?search_query=css+flexbox+tutorial", type: "video" }
                        ]
                    },
                    {
                        title: "Git Version Control",
                        category: "Tools",
                        subItems: [{ text: "Install Git" }, { text: "Make first commit" }, { text: "Push to GitHub" }],
                        resources: [
                            { title: "Pro Git Book", url: "https://git-scm.com/book/en/v2", type: "book" },
                            { title: "Git & GitHub for Beginners (YouTube)", url: "https://www.youtube.com/results?search_query=git+github+tutorial", type: "video" }
                        ]
                    }
                ]
            });
        }

        let taskInstruction = `3. Suggest the 3 most logical, IMMEDIATE next steps for *that specific domain*.`;
        if (focusNode) {
            taskInstruction = `3. The user is currently focused on the skill: "${focusNode.title}". Suggest 3 logical next steps specifically to master or branch out from "${focusNode.title}".`;
        }

        const prompt = `You are an Expert Knowledge Architect capable of mapping learning paths for ANY domain (Cooking, Music, Sports, Art, Science, Magic, etc.).
        
        CRITICAL TASK:
        1.  ANALYZE the existing skills to determine the specific domain (e.g., "This user is learning Baking", or "This user is learning Guitar").
        2.  Do NOT assume the user is learning technology unless the skills are explicitly tech-related (like Coding, Python).
        ${taskInstruction}
        
        CURRENT SKILL CONTEXT:
${skillContext}

        INSTRUCTIONS FOR SUGGESTIONS:
        1.  Ensure the suggestion is a direct, logical successor to the current skills/focus.
        2.  Provide a clear, concise title (3-5 words max).
        3.  Suggest an appropriate category.
        4.  Provide a **comprehensive** list of **at least 5-7** actionable milestones (sub-items). Do not artificially limit the count.
        5.  **CRITICAL - LINK POLICY**:
            - You are FORBIDDEN from guessing specific URLs (e.g., specific Medium articles or blog posts) as they are often broken.
            - You MUST use **Search Query URLs** to guarantee the link works.
            
        6.  **REQUIRED RESOURCES PER TASK**:
            - For EACH milestone task, provide exactly 2 resources:
            - **1 YouTube Video**: "https://www.youtube.com/results?search_query=[Task Name] Tutorial"
            - **1 Article/Guide**: "https://www.google.com/search?q=[Task Name] Guide"
            
        7.  Provide 2-3 high-quality general learning resources for the overall skill (also using Search Queries).

        Return ONLY a valid JSON array with this exact structure (no markdown, no code blocks, no explanations):
        [
            {
                "title": "Skill Name",
                "category": "Category Name",
                "subItems": [
                    {
                        "text": "Task 1: Understand X",
                        "resources": [
                            { "title": "Video: Understanding X", "url": "...", "type": "video" },
                            { "title": "Read: Guide to X", "url": "...", "type": "article" }
                        ]
                    }
                ],
                "resources": [{ "title": "General Resource Title", "url": "...", "type": "video" }]
            }
        ]`;

        const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

        // Retry logic for rate limiting
        let lastError: any = null;
        const maxRetries = 3;

        for (let attempt = 1; attempt <= maxRetries; attempt++) {
            try {
                console.log(`Attempt ${attempt} of ${maxRetries}...`);

                const result = await model.generateContent(prompt);
                const response = await result.response;
                let text = response.text();

                console.log('Gemini raw response:', text);

                // Clean up response - remove markdown code blocks if present
                text = text.trim();
                if (text.startsWith('```json')) {
                    text = text.replace(/```json\n?/g, '').replace(/```\n?/g, '');
                } else if (text.startsWith('```')) {
                    text = text.replace(/```\n?/g, '');
                }
                text = text.trim();

                // Parse JSON response
                const suggestions = JSON.parse(text);

                // Validate suggestions structure
                if (!Array.isArray(suggestions) || suggestions.length === 0) {
                    throw new Error('Invalid suggestions format');
                }

                console.log('Successfully generated suggestions');
                return NextResponse.json({ suggestions: suggestions.slice(0, 3) });

            } catch (error: any) {
                lastError = error;
                console.error(`Attempt ${attempt} failed:`, error.message);

                // Check if it's a rate limit error
                if (error.message && error.message.includes('429')) {
                    const retryAfter = attempt * 5000; // Exponential backoff: 5s, 10s, 15s
                    console.log(`Rate limited. Retrying after ${retryAfter}ms...`);
                    if (attempt < maxRetries) {
                        await wait(retryAfter);
                        continue;
                    }
                }

                // If it's not a rate limit error or last attempt, throw
                if (attempt === maxRetries) {
                    throw error;
                }
            }
        }

        throw lastError;

    } catch (error: any) {
        console.error('Gemini API Error:', error);
        console.error('Error details:', error.message, error.stack);

        // Check if rate limited
        if (error.message && (error.message.includes('429') || error.message.includes('RESOURCE_EXHAUSTED'))) {
            return NextResponse.json(
                {
                    error: 'API rate limit exceeded. Please wait a moment and try again.',
                    details: error.message
                },
                { status: 429 }
            );
        }

        return NextResponse.json(
            { error: 'Failed to generate suggestions', details: error.message },
            { status: 500 }
        );
    }
}
