import { z } from "zod";
export declare const aiAnalysisSchema: z.ZodObject<{
    overallScore: z.ZodNumber;
    atsScore: z.ZodNumber;
    sectionScores: z.ZodObject<{
        formatting: z.ZodNumber;
        skills: z.ZodNumber;
        experience: z.ZodNumber;
        education: z.ZodNumber;
        projects: z.ZodNumber;
    }, z.core.$strict>;
    technicalSkills: z.ZodArray<z.ZodObject<{
        name: z.ZodString;
        category: z.ZodEnum<{
            language: "language";
            framework: "framework";
            tool: "tool";
            database: "database";
            cloud: "cloud";
            soft: "soft";
        }>;
        proficiencySignal: z.ZodEnum<{
            strong: "strong";
            moderate: "moderate";
            mentioned: "mentioned";
        }>;
        occurrences: z.ZodNumber;
    }, z.core.$strict>>;
    softSkills: z.ZodArray<z.ZodObject<{
        name: z.ZodString;
        category: z.ZodEnum<{
            language: "language";
            framework: "framework";
            tool: "tool";
            database: "database";
            cloud: "cloud";
            soft: "soft";
        }>;
        proficiencySignal: z.ZodEnum<{
            strong: "strong";
            moderate: "moderate";
            mentioned: "mentioned";
        }>;
        occurrences: z.ZodNumber;
    }, z.core.$strict>>;
    missingSkills: z.ZodArray<z.ZodString>;
    missingKeywords: z.ZodArray<z.ZodObject<{
        keyword: z.ZodString;
        category: z.ZodString;
        importance: z.ZodEnum<{
            high: "high";
            medium: "medium";
            low: "low";
        }>;
        reason: z.ZodString;
    }, z.core.$strict>>;
    strengths: z.ZodArray<z.ZodString>;
    weaknesses: z.ZodArray<z.ZodString>;
    recommendations: z.ZodArray<z.ZodObject<{
        title: z.ZodString;
        priority: z.ZodEnum<{
            high: "high";
            medium: "medium";
            low: "low";
        }>;
        section: z.ZodString;
        description: z.ZodString;
    }, z.core.$strict>>;
    atsChecks: z.ZodArray<z.ZodObject<{
        rule: z.ZodString;
        status: z.ZodEnum<{
            pass: "pass";
            warning: "warning";
            fail: "fail";
        }>;
        detail: z.ZodString;
    }, z.core.$strict>>;
    contactFields: z.ZodArray<z.ZodObject<{
        field: z.ZodEnum<{
            Email: "Email";
            Phone: "Phone";
            LinkedIn: "LinkedIn";
            GitHub: "GitHub";
            Portfolio: "Portfolio";
            Location: "Location";
        }>;
        present: z.ZodBoolean;
        detail: z.ZodString;
    }, z.core.$strict>>;
    contactAnalysis: z.ZodObject<{
        sectionName: z.ZodString;
        score: z.ZodNumber;
        status: z.ZodEnum<{
            pass: "pass";
            warning: "warning";
            fail: "fail";
        }>;
        summary: z.ZodString;
        observations: z.ZodArray<z.ZodString>;
        recommendations: z.ZodArray<z.ZodString>;
    }, z.core.$strict>;
    summaryAnalysis: z.ZodObject<{
        sectionName: z.ZodString;
        score: z.ZodNumber;
        status: z.ZodEnum<{
            pass: "pass";
            warning: "warning";
            fail: "fail";
        }>;
        summary: z.ZodString;
        observations: z.ZodArray<z.ZodString>;
        recommendations: z.ZodArray<z.ZodString>;
    }, z.core.$strict>;
    formattingAnalysis: z.ZodObject<{
        sectionName: z.ZodString;
        score: z.ZodNumber;
        status: z.ZodEnum<{
            pass: "pass";
            warning: "warning";
            fail: "fail";
        }>;
        summary: z.ZodString;
        observations: z.ZodArray<z.ZodString>;
        recommendations: z.ZodArray<z.ZodString>;
    }, z.core.$strict>;
    experienceAnalysis: z.ZodObject<{
        sectionName: z.ZodString;
        score: z.ZodNumber;
        status: z.ZodEnum<{
            pass: "pass";
            warning: "warning";
            fail: "fail";
        }>;
        summary: z.ZodString;
        observations: z.ZodArray<z.ZodString>;
        recommendations: z.ZodArray<z.ZodString>;
    }, z.core.$strict>;
    educationAnalysis: z.ZodObject<{
        sectionName: z.ZodString;
        score: z.ZodNumber;
        status: z.ZodEnum<{
            pass: "pass";
            warning: "warning";
            fail: "fail";
        }>;
        summary: z.ZodString;
        observations: z.ZodArray<z.ZodString>;
        recommendations: z.ZodArray<z.ZodString>;
    }, z.core.$strict>;
    projectAnalysis: z.ZodObject<{
        sectionName: z.ZodString;
        score: z.ZodNumber;
        status: z.ZodEnum<{
            pass: "pass";
            warning: "warning";
            fail: "fail";
        }>;
        summary: z.ZodString;
        observations: z.ZodArray<z.ZodString>;
        recommendations: z.ZodArray<z.ZodString>;
    }, z.core.$strict>;
    weakVerbs: z.ZodArray<z.ZodObject<{
        weakPhrase: z.ZodString;
        betterVerbs: z.ZodArray<z.ZodString>;
        section: z.ZodString;
        contextNote: z.ZodString;
    }, z.core.$strict>>;
    missingAchievements: z.ZodArray<z.ZodObject<{
        section: z.ZodString;
        currentObservation: z.ZodString;
        suggestedMetric: z.ZodString;
    }, z.core.$strict>>;
    bulletImprovements: z.ZodArray<z.ZodObject<{
        section: z.ZodString;
        issue: z.ZodString;
        before: z.ZodString;
        after: z.ZodString;
        suggestedVerbs: z.ZodArray<z.ZodString>;
        category: z.ZodEnum<{
            impact: "impact";
            verbs: "verbs";
            keywords: "keywords";
            clarity: "clarity";
        }>;
    }, z.core.$strict>>;
    actionVerbsToAdd: z.ZodArray<z.ZodString>;
}, z.core.$strict>;
export declare const aiJobMatchSchema: z.ZodObject<{
    matchPercentage: z.ZodNumber;
    matchedSkills: z.ZodArray<z.ZodString>;
    missingSkills: z.ZodArray<z.ZodString>;
    partialMatches: z.ZodArray<z.ZodString>;
    suggestions: z.ZodArray<z.ZodObject<{
        title: z.ZodString;
        detail: z.ZodString;
        priority: z.ZodEnum<{
            high: "high";
            medium: "medium";
            low: "low";
        }>;
    }, z.core.$strict>>;
    relevantExperience: z.ZodArray<z.ZodString>;
}, z.core.$strict>;
export declare const analyzeRequestSchema: z.ZodObject<{
    resumeId: z.ZodString;
    fileName: z.ZodOptional<z.ZodString>;
    fileSizeBytes: z.ZodOptional<z.ZodNumber>;
    fileType: z.ZodOptional<z.ZodEnum<{
        pdf: "pdf";
        docx: "docx";
    }>>;
    targetRole: z.ZodString;
    jobDescription: z.ZodOptional<z.ZodString>;
}, z.core.$strict>;
export declare const jobMatchRequestSchema: z.ZodObject<{
    resumeId: z.ZodString;
    jobTitle: z.ZodString;
    jobDescription: z.ZodString;
}, z.core.$strict>;
export declare const shareCreateSchema: z.ZodObject<{
    reportId: z.ZodString;
}, z.core.$strict>;
export declare function parseRequest<T>(schema: z.ZodType<T>, value: unknown): T;
