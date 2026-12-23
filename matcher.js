import { sanitizeUser } from './auth.js';

const EXP_RANK = {
  Beginner: 1,
  Intermediate: 2,
  Advanced: 3,
};

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'into', 'your', 'our', 'are', 'will',
  'build', 'app', 'project', 'team', 'need', 'looking', 'using', 'based', 'system', 'web',
  'tool', 'platform', 'help', 'make', 'create', 'want', 'student', 'campus', 'can', 'who',
]);

function normalize(str = '') {
  return String(str).toLowerCase().trim();
}

function tokenize(text = '') {
  return Array.from(
    new Set(
      normalize(text)
        .replace(/[^a-z0-9+#.\s-]/g, ' ')
        .split(/\s+/)
        .filter((w) => w.length >= 2 && !STOP_WORDS.has(w))
    )
  );
}

function skillTokensMatch(reqSkill, candidateSkill) {
  const a = normalize(reqSkill);
  const b = normalize(candidateSkill);
  if (!a || !b) return false;
  if (a === b || a.includes(b) || b.includes(a)) return true;
  // Common synonym clusters
  const groups = [
    ['ui/ux', 'ui', 'ux', 'figma', 'design', 'product design'],
    ['ml', 'machine learning', 'ai', 'artificial intelligence', 'computer vision', 'nlp', 'pytorch'],
    ['frontend', 'react', 'next.js', 'tailwind', 'html', 'css', 'web development', 'javascript', 'typescript'],
    ['backend', 'node.js', 'express', 'fastapi', 'flask', 'api', 'sql', 'mongodb', 'rest'],
    ['iot', 'arduino', 'esp32', 'embedded', 'electronics', 'hardware', 'sensor'],
    ['cad', 'solidworks', 'fusion 360', '3d printing', 'mechanical', 'robotics'],
    ['dsa', 'algorithms', 'data structures', 'cp', 'competitive'],
    ['writing', 'content', 'documentation', 'copywriting', 'pitch'],
  ];
  for (const g of groups) {
    const aHit = g.some((k) => a.includes(k));
    const bHit = g.some((k) => b.includes(k));
    if (aHit && bHit) return true;
  }
  return false;
}

/**
 * Deterministic AI Team Matcher — NO random percentages.
 * Score breakdown (0–100):
 *  - Skill Match: 50 pts (exact/synonym match vs requiredSkills)
 *  - Interests & Context Alignment: 15 pts (description tokens vs bio/interests/learn)
 *  - Project Experience vs Preferred Level: 15 pts
 *  - Availability: 10 pts
 *  - Complementary Abilities: 10 pts (skills candidate adds that requester lacks)
 */
export function matchTeammates(db, requesterUser, input = {}) {
  const {
    projectTitle = '',
    projectDescription = '',
    requiredSkills = [],
    teamSize = 3,
    preferredExperience = 'Any',
  } = input;

  const cleanReqSkills = (Array.isArray(requiredSkills) ? requiredSkills : [])
    .map((s) => String(s).trim())
    .filter(Boolean);

  const descTokens = tokenize(`${projectTitle} ${projectDescription}`);
  const requesterTeachSet = new Set(
    (requesterUser?.skillsTeach || []).map((s) => normalize(s.name))
  );

  const candidates = db.users.filter(
    (u) => u.role === 'student' && (!requesterUser || u.id !== requesterUser.id)
  );

  const results = candidates.map((cand) => {
    const candTeach = cand.skillsTeach || [];
    const candLearn = cand.skillsLearn || [];
    const candInterests = cand.interests || [];
    const candSoft = cand.softSkills || [];
    const candProjectTags = (cand.portfolioProjects || []).flatMap((p) => [
      ...(p.tags || []),
      p.title,
      p.description,
    ]);

    const reasons = [];

    // 1. Skill Match (50 pts)
    const matchedSkills = [];
    const missingFromReq = [];
    let skillScore = 0;

    if (cleanReqSkills.length > 0) {
      let weightedHits = 0;
      for (const reqSk of cleanReqSkills) {
        const teachHit = candTeach.find(
          (t) => skillTokensMatch(reqSk, t.name) || skillTokensMatch(reqSk, t.category)
        );
        const projHit = candProjectTags.some((pt) => skillTokensMatch(reqSk, pt));
        const learnHit = candLearn.find(
          (l) => skillTokensMatch(reqSk, l.name) || skillTokensMatch(reqSk, l.category)
        );
        if (teachHit) {
          const levelBonus = teachHit.level === 'Advanced' ? 1.0 : teachHit.level === 'Intermediate' ? 0.88 : 0.72;
          weightedHits += levelBonus;
          matchedSkills.push(`${teachHit.name} (${teachHit.level})`);
        } else if (projHit) {
          weightedHits += 0.65;
          matchedSkills.push(`${reqSk} (project experience)`);
        } else if (learnHit) {
          weightedHits += 0.25;
          missingFromReq.push(`${reqSk} (currently learning)`);
        } else {
          missingFromReq.push(reqSk);
        }
      }
      skillScore = Math.round((weightedHits / cleanReqSkills.length) * 50);
      if (matchedSkills.length > 0) {
        reasons.push(`Strong skill match in ${matchedSkills.slice(0, 3).join(', ')}`);
      }
    } else if (descTokens.length > 0) {
      // Fallback if user only provided title/description
      const teachText = candTeach.map((t) => `${t.name} ${t.category}`).join(' ');
      const hits = descTokens.filter((tok) => normalize(teachText).includes(tok));
      skillScore = Math.min(45, hits.length * 12);
      if (hits.length > 0) {
        reasons.push(`Relevant expertise matching "${hits.slice(0, 3).join(', ')}"`);
      }
    } else {
      skillScore = Math.min(30, candTeach.length * 10);
    }

    // 2. Interests & Context Alignment (15 pts)
    const contextText = normalize(
      `${cand.bio || ''} ${candInterests.join(' ')} ${candLearn.map((l) => l.name).join(' ')} ${candProjectTags.join(' ')}`
    );
    const interestHits = descTokens.filter((tok) => contextText.includes(tok));
    const exactInterestHits = candInterests.filter((i) =>
      descTokens.some((tok) => normalize(i).includes(tok))
    );
    const interestScore = Math.min(15, exactInterestHits.length * 6 + interestHits.length * 2);
    if (exactInterestHits.length > 0) {
      reasons.push(`Shared interest in ${exactInterestHits.slice(0, 2).join(' & ')}`);
    } else if (interestHits.length > 0) {
      reasons.push(`Profile aligns with project focus (${interestHits.slice(0, 2).join(', ')})`);
    }

    // 3. Project Experience vs Preferred Level (15 pts)
    const completedSwaps = db.skillSwaps.filter(
      (s) => (s.fromUserId === cand.id || s.toUserId === cand.id) && s.status === 'completed'
    ).length;
    const projectCount = (cand.portfolioProjects || []).length;
    const achCount = (cand.achievements || []).length;
    const candExpLabel = cand.experienceLevel || 'Intermediate';
    const candExpVal = EXP_RANK[candExpLabel] || 2;
    const expDepth = Math.min(1, (projectCount * 0.35 + achCount * 0.25 + completedSwaps * 0.2 + (cand.mentorSessionsCompleted || 0) * 0.05));

    let experienceScore = 8;
    if (preferredExperience === 'Any' || !preferredExperience) {
      experienceScore = Math.round(7 + expDepth * 8);
      if (projectCount > 0 || achCount > 0) {
        reasons.push(`${projectCount} portfolio project${projectCount === 1 ? '' : 's'} & ${achCount} achievement${achCount === 1 ? '' : 's'}`);
      }
    } else {
      const prefVal = EXP_RANK[preferredExperience] || 2;
      const diff = Math.abs(candExpVal - prefVal);
      if (diff === 0) {
        experienceScore = Math.round(12 + expDepth * 3);
        reasons.push(`Matches preferred ${preferredExperience.toLowerCase()} experience level`);
      } else if (diff === 1 && candExpVal > prefVal) {
        experienceScore = Math.round(11 + expDepth * 2);
        reasons.push(`Exceeds preferred level (${candExpLabel}) — brings strong leadership`);
      } else if (diff === 1) {
        experienceScore = Math.round(8 + expDepth * 3);
      } else {
        experienceScore = Math.round(4 + expDepth * 2);
      }
    }

    // 4. Availability (10 pts)
    const availStr = normalize(cand.availability || '');
    let availabilityScore = 4;
    if (availStr) {
      availabilityScore = 6;
      if (availStr.includes('weekend')) availabilityScore += 2;
      if (availStr.includes('evening') || availStr.includes('weekday') || availStr.includes('open') || availStr.includes('flexible') || availStr.includes('hrs')) {
        availabilityScore += 2;
      }
      availabilityScore = Math.min(10, availabilityScore);
      reasons.push(`Available: ${cand.availability}`);
    }

    // 5. Complementary Abilities (10 pts)
    const complementary = candTeach.filter(
      (t) => !requesterTeachSet.has(normalize(t.name))
    );
    const compScore = Math.min(10, complementary.length * 4 + (candSoft.length >= 3 ? 2 : 0));
    if (complementary.length > 0) {
      reasons.push(
        `Complementary skills you don’t have: ${complementary.slice(0, 2).map((c) => c.name).join(', ')}`
      );
    }

    const totalScore = Math.min(
      99,
      Math.max(12, skillScore + interestScore + experienceScore + availabilityScore + compScore)
    );

    const existingInvite = (db.invitations || []).find(
      (inv) =>
        requesterUser &&
        inv.fromUserId === requesterUser.id &&
        inv.toUserId === cand.id &&
        normalize(inv.projectTitle) === normalize(projectTitle || 'Untitled Project')
    );

    return {
      user: sanitizeUser(cand),
      matchScore: totalScore,
      breakdown: {
        skills: skillScore,
        interests: interestScore,
        experience: experienceScore,
        availability: availabilityScore,
        complementary: compScore,
      },
      matchedSkills,
      complementarySkills: complementary.map((c) => c.name),
      reasons: reasons.slice(0, 4),
      invited: Boolean(existingInvite),
      invitationStatus: existingInvite?.status || null,
      stats: {
        projects: projectCount,
        achievements: achCount,
        completedSwaps,
      },
    };
  });

  results.sort((a, b) => b.matchScore - a.matchScore);
  return {
    teamSize: Number(teamSize) || 3,
    preferredExperience,
    requiredSkills: cleanReqSkills,
    matches: results,
    algorithm: 'UniBridge Weighted Profile Matcher (Skills 50% · Interests 15% · Experience 15% · Availability 10% · Complementary 10%)',
  };
}

/**
 * Real DB-grounded opportunity recommendation scoring
 */
export function rankOpportunitiesForUser(opportunities, user) {
  if (!user) {
    return opportunities.map((o) => ({ ...o, matchScore: 0, matchReasons: [] }));
  }
  const userTerms = new Set([
    ...(user.skillsTeach || []).map((s) => normalize(s.name)),
    ...(user.skillsLearn || []).map((s) => normalize(s.name)),
    ...(user.interests || []).map((i) => normalize(i)),
    normalize(user.branch || ''),
  ].filter(Boolean));

  return opportunities.map((opp) => {
    const oppTerms = [...(opp.tags || []), opp.category, opp.title, opp.description].join(' ');
    const reasons = [];
    let hits = 0;
    for (const term of userTerms) {
      if (term.length >= 2 && normalize(oppTerms).includes(term)) {
        hits += 1;
        if (reasons.length < 2) reasons.push(term);
      }
    }
    const yearMatch = normalize(opp.eligibility || '').includes(normalize(user.year || '').split(' ')[0]);
    const isFreshers = normalize(user.year || '').includes('1st') && normalize(opp.tags?.join(' ') || '').includes('fresh');
    const score = Math.min(
      98,
      25 + hits * 20 + (yearMatch ? 12 : 0) + (isFreshers ? 18 : 0) + (opp.isFeatured ? 5 : 0)
    );
    const matchReasons = [];
    if (reasons.length > 0) matchReasons.push(`Matches your profile: ${reasons.join(', ')}`);
    if (yearMatch || isFreshers) matchReasons.push(`Great fit for ${user.year} students`);
    return { ...opp, matchScore: score, matchReasons };
  });
}

/**
 * Builds rich, structured recommendations directly from live DB for any UniBuddy query
 */
function buildDbRecommendations(db, user, message) {
  const q = normalize(message);
  const cards = [];

  // Check if user is asking to learn a skill / find a teacher / SkillSwap
  const allSkills = Array.from(
    new Set(db.users.flatMap((u) => (u.skillsTeach || []).map((s) => s.name)))
  );
  const mentionedSkills = allSkills.filter((sk) => {
    const low = normalize(sk);
    return q.includes(low) || low.split(/[&\s/]+/).some((part) => part.length >= 3 && q.includes(part));
  });

  if (
    mentionedSkills.length > 0 ||
    q.includes('teach') ||
    q.includes('learn') ||
    q.includes('skillswap') ||
    q.includes('swap') ||
    q.includes('skill')
  ) {
    const candidates = db.users
      .filter((u) => u.role === 'student' && (!user || u.id !== user.id))
      .filter((u) => {
        if (mentionedSkills.length === 0) return true;
        return (u.skillsTeach || []).some((t) =>
          mentionedSkills.some((ms) => skillTokensMatch(ms, t.name))
        );
      })
      .slice(0, 3);

    for (const c of candidates) {
      const relevant = (c.skillsTeach || []).map((t) => t.name).slice(0, 3).join(', ');
      cards.push({
        type: 'student',
        title: c.name,
        subtitle: `${c.branch} · ${c.year}`,
        meta: `Teaches: ${relevant}`,
        link: `/profile/${c.id}`,
        badge: 'Skill Teacher',
      });
    }
  }

  // Check teammates / hackathon / project intent
  if (
    q.includes('team') ||
    q.includes('hackathon') ||
    q.includes('partner') ||
    q.includes('collaborat') ||
    q.includes('project') ||
    q.includes('build')
  ) {
    const reqSkills = mentionedSkills.length
      ? mentionedSkills
      : user?.skillsLearn?.map((s) => s.name) || ['React', 'UI/UX Design'];
    const matchRes = matchTeammates(db, user, {
      projectTitle: message,
      projectDescription: message,
      requiredSkills: reqSkills,
    });
    for (const m of matchRes.matches.slice(0, 2)) {
      if (!cards.some((c) => c.title === m.user.name)) {
        cards.push({
          type: 'student',
          title: m.user.name,
          subtitle: `${m.user.branch} · ${m.user.year}`,
          meta: m.reasons[0] || `Skills: ${(m.user.skillsTeach || []).map((s) => s.name).join(', ')}`,
          link: `/teammates`,
          badge: `${m.matchScore}% Match`,
        });
      }
    }
  }

  // Check opportunities intent
  if (
    q.includes('opportunit') ||
    q.includes('intern') ||
    q.includes('workshop') ||
    q.includes('scholarship') ||
    q.includes('contest') ||
    q.includes('competition') ||
    q.includes('event') ||
    q.includes('hackathon') ||
    q.includes('research') ||
    q.includes('deadline')
  ) {
    const ranked = rankOpportunitiesForUser(db.opportunities, user).sort((a, b) => {
      const aMatch = q.includes(normalize(a.category).slice(0, 5)) ? 100 : 0;
      const bMatch = q.includes(normalize(b.category).slice(0, 5)) ? 100 : 0;
      return bMatch + b.matchScore - (aMatch + a.matchScore);
    });
    for (const o of ranked.slice(0, 3)) {
      cards.push({
        type: 'opportunity',
        title: o.title.replace(' (Demo Listing)', ''),
        subtitle: `${o.category} · Due ${o.deadline}`,
        meta: o.mode,
        link: '/opportunities',
        badge: o.matchScore >= 50 ? `${o.matchScore}% Fit` : o.category,
      });
    }
  }

  // Check mentor / senior intent
  if (q.includes('mentor') || q.includes('senior') || q.includes('guidance') || q.includes('placement') || q.includes('resume')) {
    const mentors = db.users.filter((u) => u.mentorEnabled && (!user || u.id !== user.id)).slice(0, 2);
    for (const m of mentors) {
      if (!cards.some((c) => c.title === m.name)) {
        cards.push({
          type: 'mentor',
          title: m.name,
          subtitle: `${m.branch} · ${m.year} Mentor`,
          meta: (m.mentorAreas || []).slice(0, 2).join(' · '),
          link: '/mentors',
          badge: `★ ${m.mentorRating || '4.8'}`,
        });
      }
    }
  }

  return { cards: cards.slice(0, 4), mentionedSkills };
}

function buildLocalGroundedReply(db, user, message, recs) {
  const q = normalize(message);
  const firstName = user?.name?.split(' ')[0] || 'there';

  // Help Credits / platform navigation
  if (q.includes('credit') || q.includes('reward') || q.includes('point')) {
    const balance = user?.helpCredits ?? 0;
    return `Hi ${firstName}! You currently have **${balance} Help Credits** (non-monetary campus contribution credits).\n\nYou earn them automatically on UniBridge by:\n• Completing a **SkillSwap** exchange (+25 credits)\n• Having a **Help Desk or Q&A** answer marked helpful (+15 credits)\n• Posting helpful answers (+5 credits)\n• Completing a **Senior Connect** mentoring session (+30 credits)\n• Sharing a senior experience post (+10 credits)\n\nView your full contribution history in **My Profile → Skill Passport**.`;
  }

  if (q.includes('how') && (q.includes('use') || q.includes('navigate') || q.includes('work') || q.includes('unibridge'))) {
    return `Here’s how to get the most out of **UniBridge** quickly, ${firstName}:\n\n1. **SkillSwap** — Exchange what you know for what you want to learn, chat inside the exchange, and earn ratings & Help Credits.\n2. **Find Teammates (AI Team Matcher)** — Enter your project idea & skills to get real weighted match scores based on actual student profiles.\n3. **Opportunity Radar** — Browse personalized hackathons, internships, workshops, and save deadlines.\n4. **Senior Connect** — Filter mentors by department, year, or skill, and read senior experience posts.\n5. **Campus Help Desk** — Ask campus questions, upvote answers, and mark solutions helpful.\n6. **My Profile (Skill Passport)** — Showcase your skills, projects, certifications, and share your digital identity.`;
  }

  // Who can teach a skill
  if (recs.mentionedSkills.length > 0 && (q.includes('teach') || q.includes('learn') || q.includes('who') || q.includes('swap'))) {
    const teachers = recs.cards.filter((c) => c.type === 'student');
    if (teachers.length > 0) {
      const names = teachers.map((t) => `**${t.title}** (${t.subtitle} — ${t.meta})`).join('\n• ');
      return `I checked the live UniBridge student directory for **${recs.mentionedSkills.join(', ')}**. Here are the best peers to connect with:\n\n• ${names}\n\nClick any card below to view their Skill Passport or head to **SkillSwap** to propose an exchange!`;
    }
  }

  // Skills to learn next
  if (q.includes('what skill') || q.includes('should i learn') || q.includes('roadmap') || q.includes('suggest')) {
    const myTeach = (user?.skillsTeach || []).map((s) => s.name);
    const myLearn = (user?.skillsLearn || []).map((s) => s.name);
    const demandCounts = new Map();
    for (const p of db.projects.filter((pr) => pr.status === 'open')) {
      for (const sk of p.requiredSkills || []) {
        if (!myTeach.some((t) => normalize(t) === normalize(sk))) {
          demandCounts.set(sk, (demandCounts.get(sk) || 0) + 1);
        }
      }
    }
    const topDemand = Array.from(demandCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([sk, cnt]) => `**${sk}** (requested in ${cnt} open project${cnt > 1 ? 's' : ''})`);
    return `Based on your current skills (${myTeach.join(', ') || 'just getting started'}) and live open projects on UniBridge, here are high-leverage skills to learn next:\n\n• ${topDemand.join('\n• ') || '**UI/UX Design**, **Machine Learning**, **Node.js & Express**'}\n${myLearn.length ? `\nYou already have **${myLearn.join(', ')}** on your learning list — check **SkillSwap** for mutual matches who want to learn ${myTeach[0] || 'your skills'}!` : '\nAdd your learning goals in **My Profile** to unlock automatic mutual SkillSwap matches.'}`;
  }

  // Opportunities
  if (q.includes('intern') || q.includes('opportunit') || q.includes('scholarship') || q.includes('workshop') || q.includes('competition') || q.includes('contest') || q.includes('deadline')) {
    const opps = recs.cards.filter((c) => c.type === 'opportunity');
    if (opps.length > 0) {
      return `I scanned **Opportunity Radar** against your profile (${user?.branch || 'student'}, ${(user?.skillsTeach || []).map((s) => s.name).join(', ') || 'general'}). Top recommendations right now:\n\n• ${opps.map((o) => `**${o.title}** — ${o.subtitle} (${o.meta})`).join('\n• ')}\n\nOpen **Opportunity Radar** to bookmark them and track deadlines!`;
    }
  }

  // Team matching
  if (q.includes('team') || q.includes('hackathon') || q.includes('partner') || q.includes('collaborat') || q.includes('build')) {
    const teammates = recs.cards.filter((c) => c.type === 'student');
    return `I ran the live **UniBridge Weighted Matcher** against campus student profiles for your query! Top compatible teammates:\n\n• ${teammates.map((t) => `**${t.title}** (${t.badge}) — ${t.meta}`).join('\n• ')}\n\nTry the **AI Team Matcher** tab inside **Find Teammates** to enter your full project brief, team size, and send direct invitations.`;
  }

  // Mentors
  if (q.includes('mentor') || q.includes('senior') || q.includes('guidance') || q.includes('placement') || q.includes('resume')) {
    const mentors = recs.cards.filter((c) => c.type === 'mentor');
    return `Here are approachable senior mentors on **Senior Connect** right now:\n\n• ${mentors.map((m) => `**${m.title}** (${m.subtitle}, ${m.badge}) — ${m.meta}`).join('\n• ')}\n\nYou can also browse senior experience posts for internship and hackathon lessons.`;
  }

  // General contextual overview
  const openProjects = db.projects.filter((p) => p.status === 'open').length;
  const studentCount = db.users.filter((u) => u.role === 'student').length;
  return `Hey ${firstName}! I’m **UniBuddy**, connected directly to your live UniBridge workspace (${studentCount} demo students, ${openProjects} open projects, ${db.opportunities.length} opportunities, and ${db.users.filter((u) => u.mentorEnabled).length} mentors).\n\nTry asking me:\n• *"Who can teach me UI/UX Design or Machine Learning?"*\n• *"Find teammates for an AI sustainability hackathon"*\n• *"Which internships or workshops match my skills?"*\n• *"What skills should I learn next?"*\n• *"How do Help Credits work?"*\n\n*(Tip: Add a server-side \`GEMINI_API_KEY\` in \`backend/.env\` to unlock full generative Gemini responses on top of live DB context.)*`;
}

export async function generateUniBuddyReply(db, user, message, history = []) {
  const recs = buildDbRecommendations(db, user, message);
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const model = process.env.GEMINI_MODEL?.trim() || 'gemini-2.0-flash';

  if (apiKey) {
    try {
      const dbSnapshot = {
        currentUser: user
          ? {
              name: user.name,
              branch: user.branch,
              year: user.year,
              experienceLevel: user.experienceLevel,
              skillsTeach: (user.skillsTeach || []).map((s) => `${s.name} (${s.level})`),
              skillsLearn: (user.skillsLearn || []).map((s) => s.name),
              interests: user.interests || [],
              helpCredits: user.helpCredits || 0,
            }
          : 'Guest',
        students: db.users
          .filter((u) => u.role === 'student')
          .map((u) => ({
            name: u.name,
            branch: u.branch,
            year: u.year,
            teaches: (u.skillsTeach || []).map((s) => s.name),
            learns: (u.skillsLearn || []).map((s) => s.name),
            interests: u.interests || [],
            mentorEnabled: u.mentorEnabled,
            mentorAreas: u.mentorAreas || [],
            availability: u.availability,
          })),
        openProjects: db.projects
          .filter((p) => p.status === 'open')
          .map((p) => ({
            title: p.title,
            type: p.type,
            requiredSkills: p.requiredSkills,
            timeline: p.timeline,
          })),
        opportunities: db.opportunities.map((o) => ({
          title: o.title,
          category: o.category,
          deadline: o.deadline,
          mode: o.mode,
          tags: o.tags,
        })),
      };

      const systemInstruction = `You are UniBuddy, the friendly, sharp, contextual AI student assistant built inside UniBridge ("Your Campus. Your Connections. Your Growth.").
Always ground your recommendations in the REAL live UniBridge database snapshot provided below. Cite real student names, skills, projects, and opportunities (note they are demo listings when relevant). Never invent fake people or fake opportunities. Keep replies concise, actionable, well-formatted with short bullets, and point students to specific UniBridge pages (Dashboard, SkillSwap, Find Teammates, Opportunity Radar, Senior Connect, Campus Help Desk, My Profile / Skill Passport).

LIVE UNIBRIDGE DB SNAPSHOT:
${JSON.stringify(dbSnapshot, null, 2)}`;

      const contents = [
        ...history.slice(-6).map((h) => ({
          role: h.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: String(h.content || '') }],
        })),
        { role: 'user', parts: [{ text: message }] },
      ];

      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents,
          generationConfig: {
            temperature: 0.5,
            maxOutputTokens: 700,
          },
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const replyText =
          data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join('').trim() || '';
        if (replyText) {
          return {
            reply: replyText,
            mode: 'gemini',
            model,
            recommendations: recs.cards,
          };
        }
      } else {
        console.warn('Gemini API returned non-OK status:', response.status);
      }
    } catch (err) {
      console.warn('Gemini API call failed, falling back to local DB-grounded assistant:', err?.message);
    }
  }

  return {
    reply: buildLocalGroundedReply(db, user, message, recs),
    mode: 'local_db',
    model: 'UniBridge Smart DB Engine',
    recommendations: recs.cards,
  };
}
