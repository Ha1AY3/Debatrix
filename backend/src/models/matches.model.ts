import mongoose, { Schema, Document } from "mongoose";

export const CLAUDE_PERSONALITIES = [
    "kind", "philosophical", "academic", "proud"
] as const;

export const CHATGPT_PERSONALITIES = [
    "aggressive", "entrepreneur", "humble", "socratic"
] as const;

export const JUDGING_STYLES = [
    "balanced", "strict", "analytical", "lenient"
] as const;

export const DEBATE_POSITIONS = ["for", "against"] as const;

type claudePersonality = typeof CLAUDE_PERSONALITIES[number];
type chatgptPersonality = typeof CHATGPT_PERSONALITIES[number];
type debatePosition = typeof DEBATE_POSITIONS[number];
type judgingStyles = typeof JUDGING_STYLES[number];

type matcheStatus = | "created" | "running" | "completed" | "failed" | "cancelled";

type matchPhase = | "opening" | "counterargument" | "final" | "judging" | "aftermath" | "completed";

interface IArgument {
    content: string;
}

interface IRound {
    roundNumber: number;
    claude: IArgument;
    chatgpt: IArgument;
}

interface IScore {
    clarity: number;
    logic: number;
    counterargumentStrength: number;
    total: number;
}

interface IVerdict {
    winner: "claude" | "chatgpt";
    scores: {
        claude: IScore;
        chatgpt: IScore;
    };
    reasoning: string;
}

interface IAftermath {
    speaker: "claude" | "chatgpt";
    content: string;
    sequence: number;
}

export interface IMatch extends Document {
    userId: mongoose.Types.ObjectId;
    topic: string;

    personalities: {
        claude: claudePersonality;
        chatgpt: chatgptPersonality;
        judgingStyle: judgingStyles;
    };

    positions: {
        claude: debatePosition;
        chatgpt: debatePosition;
    };

    rounds: IRound[];
    verdict?: IVerdict;
    aftermath: IAftermath[];
    aftermathStatus: "not_started" | "running" | "completed" | "failed";

    status: matcheStatus;
    currentPhase: matchPhase;
}

const argumentSchema = new Schema<IArgument>(
    {
        content: {
            type: String,
            default: ""
        }
    },
    { _id: false }
);

const roundSchema = new Schema<IRound>(
    {
        roundNumber: {
            type: Number,
            required: true,
            min: 1,
            max: 3
        },

        claude: {
            type: argumentSchema,
            default: () => ({})
        },

        chatgpt: {
            type: argumentSchema,
            default: () => ({})
        }
    },
    { _id: false }
);

const scoreSchema = new Schema<IScore>(
    {
        clarity: { type: Number, min: 1, max: 10, required: true },
        logic: { type: Number, min: 1, max: 10, required: true },
        counterargumentStrength: {
            type: Number,
            min: 1,
            max: 10,
            required: true
        },
        total: { type: Number, min: 3, max: 30, required: true }
    },
    { _id: false }
);

const verdictSchema = new Schema<IVerdict>(
    {
        winner: {
            type: String,
            enum: ["claude", "chatgpt"],
            required: true
        },

        scores: {
            claude: {
                type: scoreSchema,
                required: true
            },
            chatgpt: {
                type: scoreSchema,
                required: true
            }
        },

        reasoning: {
            type: String,
            required: true
        }
    },
    { _id: false }
);

const aftermathSchema = new Schema<IAftermath>(
    {
        speaker: {
            type: String,
            enum: ["claude", "chatgpt"],
            required: true
        },

        content: {
            type: String,
            required: true
        },

        sequence: {
            type: Number,
            required: true
        }
    },
    { _id: false }
);

const matchSchema = new Schema<IMatch>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: "users",
            required: true,
            index: true
        },

        topic: {
            type: String,
            required: true,
            trim: true
        },

        personalities: {
            claude: {
                type: String,
                enum: CLAUDE_PERSONALITIES,
                required: true
            },

            chatgpt: {
                type: String,
                enum: CHATGPT_PERSONALITIES,
                required: true
            },

            judgingStyle: {
                type: String,
                enum: JUDGING_STYLES,
                required: true
            }
        },

        positions: {
            claude: {
                type: String,
                enum: DEBATE_POSITIONS,
                required: true
            },

            chatgpt: {
                type: String,
                enum: DEBATE_POSITIONS,
                required: true
            }
        },

        rounds: {
            type: [roundSchema],
            default: []
        },

        verdict: {
            type: verdictSchema,
            default: undefined
        },

        aftermath: {
            type: [aftermathSchema],
            default: []
        },

        aftermathStatus: {
            type: String,
            enum: ["not_started", "running", "completed", "failed"],
            default: "not_started"
        },

        status: {
            type: String,
            enum: ["created", "running", "completed", "failed", "cancelled"],
            default: "created"
        },

        currentPhase: {
            type: String,
            enum: [
                "opening",
                "counterargument",
                "final",
                "judging",
                "aftermath",
                "completed"
            ],
            default: "opening"
        },
    },
    {
        timestamps: true
    }
);

const matchModel = mongoose.model<IMatch>("matches", matchSchema);

export default matchModel;