import React, { useState } from "react";
import "./App.css";

export default function App() {
  const [age, setAge] = useState("");
  const [sex, setSex] = useState("female");
  const [goal, setGoal] = useState("fatLoss");
  const [activity, setActivity] = useState("some");
  const [sleep, setSleep] = useState("ok");
  const [stress, setStress] = useState("moderate");
  const [nutrition, setNutrition] = useState("mixed");
  const [pain, setPain] = useState("none");
  const [conditions, setConditions] = useState({
    heart: false,
    metabolic: false,
    joint: false,
    other: false,
  });
  const [notes, setNotes] = useState("");
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");

  const inputBase =
    "w-full border border-gray-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm";

  const toggleCondition = (key) => {
    setConditions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    setSummary(null);

    const ageNum = Number(age);
    if (!ageNum || ageNum < 16) {
      setError("Please enter a valid age (16+).");
      return;
    }

    const riskTag = classifyRisk({ age: ageNum, pain, conditions, stress });
    const focusAreas = buildFocusAreas({
      goal,
      activity,
      sleep,
      stress,
      nutrition,
      pain,
    });
    const quickFlags = buildCoachFlags({ conditions, pain, stress, age: ageNum });
    const coachSummary = buildCoachSummary({
      age: ageNum,
      sex,
      goal,
      activity,
      sleep,
      stress,
      nutrition,
      pain,
      conditions,
      notes,
    });

    setSummary({
      riskTag,
      focusAreas,
      quickFlags,
      coachSummary,
    });
  };

  // Very simple non-medical risk tagging
  const classifyRisk = ({ age, pain, conditions, stress }) => {
    const hasMedicalFlags =
      conditions.heart || conditions.metabolic || conditions.joint || conditions.other;
    const highPain = pain === "limits" || pain === "often";
    const highStress = stress === "high";

    if (hasMedicalFlags || highPain || (age >= 60 && (highStress || pain !== "none"))) {
      return {
        level: "caution",
        label: "Higher Caution",
        description:
          "Several factors suggest using extra care with intensity and progression. Medical clearance may be appropriate before vigorous plans.",
      };
    }

    if (age >= 50 || highStress) {
      return {
        level: "moderate",
        label: "Moderate Caution",
        description:
          "Some elements point to using a steady, gradual build of stressors (training, diet change, or recovery work).",
      };
    }

    return {
      level: "low",
      label: "Lower Caution",
      description:
        "Few red flags from these answers. A standard, progressive plan with normal monitoring may be reasonable.",
    };
  };

  const buildFocusAreas = ({
    goal,
    activity,
    sleep,
    stress,
    nutrition,
    pain,
  }) => {
    const list = [];

    // Main goal
    switch (goal) {
      case "fatLoss":
        list.push("Primary goal: body-composition / fat-loss oriented.");
        break;
      case "muscleGain":
        list.push("Primary goal: muscle / strength-oriented.");
        break;
      case "performance":
        list.push("Primary goal: performance/fitness capacity.");
        break;
      case "health":
        list.push("Primary goal: general health and wellbeing.");
        break;
      default:
        break;
    }

    // Activity level
    if (activity === "low") {
      list.push("Build a consistent movement base (steps + low-intensity work).");
    } else if (activity === "some") {
      list.push("Progress from ‘some activity’ toward a structured weekly plan.");
    } else if (activity === "high") {
      list.push("Refine training structure (intensity, deloads, recovery days).");
    }

    // Sleep
    if (sleep === "poor") {
      list.push("Sleep quality/duration is a key early focus (timing, routine, environment).");
    } else if (sleep === "ok") {
      list.push("Sleep is acceptable but could still support better recovery if nudged up.");
    }

    // Stress
    if (stress === "high") {
      list.push("Stress is high: keep training/diet changes conservative and add stress-management tools.");
    } else if (stress === "moderate") {
      list.push("Moderate stress: watch for overlap with training load and life demands.");
    }

    // Nutrition
    if (nutrition === "inconsistent") {
      list.push("Nutrition is highly inconsistent: start with basic structure (meals, hydration, protein).");
    } else if (nutrition === "mixed") {
      list.push("Nutrition is mixed: small habit changes may give good returns.");
    } else if (nutrition === "solid") {
      list.push("Nutrition pattern looks relatively solid; fine-tuning can be goal-specific.");
    }

    // Pain
    if (pain === "often" || pain === "limits") {
      list.push("Pain is a limiting factor; bias toward low-impact options and possible professional input.");
    } else if (pain === "sometimes") {
      list.push("Some intermittent pain: consider exercise selection and volume carefully.");
    }

    return list;
  };

  const buildCoachFlags = ({ conditions, pain, stress, age }) => {
    const flags = [];

    if (conditions.heart) flags.push("Heart / cardiovascular history reported.");
    if (conditions.metabolic) flags.push("Metabolic / blood-sugar / lipid issues reported.");
    if (conditions.joint) flags.push("Joint / orthopedic issues reported.");
    if (conditions.other) flags.push("Other medical conditions reported (details in notes).");

    if (pain === "often" || pain === "limits") {
      flags.push("Pain is frequent or limiting daily activities.");
    }

    if (stress === "high") {
      flags.push("High perceived stress score.");
    }

    if (age >= 60) {
      flags.push("Age 60+: consider bone, balance, and recovery needs in programming.");
    }

    if (flags.length === 0) {
      flags.push("No major self-reported red flags from this brief intake.");
    }

    return flags;
  };

  const buildCoachSummary = ({
    age,
    sex,
    goal,
    activity,
    sleep,
    stress,
    nutrition,
    pain,
    conditions,
    notes,
  }) => {
    const pieces = [];

    // Basic profile
    pieces.push(
      `Client profile: ${age}-year-old ${sex === "other" ? "client" : sex}.`
    );

    // Goal
    const goalMap = {
      fatLoss: "body-composition / fat-loss",
      muscleGain: "muscle and strength development",
      performance: "performance and fitness capacity",
      health: "general health and wellbeing",
    };
    pieces.push(`Primary stated goal: ${goalMap[goal] || "not specified"}.`);

    // Activity & capacity snapshot
    const activityMap = {
      low: "currently mostly inactive; low baseline movement.",
      some: "some consistent movement but not yet fully structured.",
      guidelines: "roughly meeting standard weekly movement guidelines.",
      high: "training at a higher or more athletic frequency.",
    };
    pieces.push(`Activity snapshot: ${activityMap[activity] || ""}`);

    // Recovery & stress snapshot
    const sleepMap = {
      poor: "Sleep: poor or fragmented.",
      ok: "Sleep: fair/okay, room to improve.",
      good: "Sleep: generally good and supportive.",
    };
    const stressMap = {
      low: "Stress: relatively low.",
      moderate: "Stress: moderate day-to-day load.",
      high: "Stress: high or frequently overwhelming.",
    };
    pieces.push(`${sleepMap[sleep] || ""} ${stressMap[stress] || ""}`.trim());

    // Nutrition snapshot
    const nutritionMap = {
      inconsistent: "Nutrition pattern: very inconsistent; large swings across days.",
      mixed: "Nutrition pattern: mixed; some structure but many variable days.",
      solid: "Nutrition pattern: relatively solid; some structure in place.",
    };
    pieces.push(nutritionMap[nutrition] || "");

    // Pain & medical
    const painMap = {
      none: "No regular pain reported.",
      sometimes: "Intermittent pain reported but not strongly limiting.",
      often: "Pain reported often, may influence exercise choices.",
      limits: "Pain clearly limiting normal activity or movement options.",
    };
    pieces.push(`Pain report: ${painMap[pain] || ""}`);

    const condList = [];
    if (conditions.heart) condList.push("heart / cardiovascular");
    if (conditions.metabolic) condList.push("metabolic / blood-sugar / lipid");
    if (conditions.joint) condList.push("joint / orthopedic");
    if (conditions.other) condList.push("other medical issues (see notes)");

    if (condList.length > 0) {
      pieces.push(`Medical context: ${condList.join(", ")} self-reported.`);
    } else {
      pieces.push("Medical context: no specific conditions self-reported in this brief form.");
    }

    if (notes.trim()) {
      pieces.push(`Client extra notes: "${notes.trim()}"`);
    }

    return pieces.filter(Boolean).join(" ");
  };

  const badgeClass = (level) => {
    switch (level) {
      case "low":
        return "bg-emerald-100 text-emerald-700";
      case "moderate":
        return "bg-yellow-100 text-yellow-700";
      case "caution":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex justify-center py-10 px-4">
      <div className="w-full max-w-3xl h-fit bg-white shadow-md rounded-xl p-6 space-y-6">
        <h2 className="text-2xl font-semibold text-center">
          Coach-Readable Health Summary Module
        </h2>
        <p className="text-gray-500 text-sm text-center">
          Quick intake to generate a structured, coach-friendly health and
          context summary. Educational only and not a medical clearance or diagnosis.
        </p>

        {/* FORM + SUMMARY LAYOUT */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* LEFT: FORM */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Basic info */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-sm font-medium block">Age (years)</label>
                <input
                  className={inputBase}
                  type="number"
                  placeholder="e.g. 37"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium block">Sex</label>
                <select
                  className={inputBase}
                  value={sex}
                  onChange={(e) => setSex(e.target.value)}
                >
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                  <option value="other">Other / Prefer not to say</option>
                </select>
              </div>
            </div>

            {/* Primary goal */}
            <div className="space-y-1">
              <label className="text-sm font-medium block">Primary goal</label>
              <select
                className={inputBase}
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
              >
                <option value="fatLoss">Fat loss / body composition</option>
                <option value="muscleGain">Muscle / strength gain</option>
                <option value="performance">Performance / fitness</option>
                <option value="health">General health / energy</option>
              </select>
            </div>

            {/* Activity */}
            <div className="space-y-1">
              <label className="text-sm font-medium block">
                Current weekly activity
              </label>
              <select
                className={inputBase}
                value={activity}
                onChange={(e) => setActivity(e.target.value)}
              >
                <option value="low">
                  Mostly inactive (few walks, no structured exercise)
                </option>
                <option value="some">
                  Some movement (1–2 light sessions per week)
                </option>
                <option value="guidelines">
                  Roughly meeting guidelines (most days active)
                </option>
                <option value="high">
                  High / athletic-level training
                </option>
              </select>
            </div>

            {/* Sleep */}
            <div className="space-y-1">
              <label className="text-sm font-medium block">
                Sleep quality (typical week)
              </label>
              <select
                className={inputBase}
                value={sleep}
                onChange={(e) => setSleep(e.target.value)}
              >
                <option value="poor">Poor / fragmented most nights</option>
                <option value="ok">Fair / okay, could be better</option>
                <option value="good">Generally good and refreshing</option>
              </select>
            </div>

            {/* Stress */}
            <div className="space-y-1">
              <label className="text-sm font-medium block">
                Overall stress level
              </label>
              <select
                className={inputBase}
                value={stress}
                onChange={(e) => setStress(e.target.value)}
              >
                <option value="low">Low</option>
                <option value="moderate">Moderate / manageable</option>
                <option value="high">High / often overwhelming</option>
              </select>
            </div>

            {/* Nutrition */}
            <div className="space-y-1">
              <label className="text-sm font-medium block">
                Nutrition consistency
              </label>
              <select
                className={inputBase}
                value={nutrition}
                onChange={(e) => setNutrition(e.target.value)}
              >
                <option value="inconsistent">
                  Very inconsistent (big swings, many skipped meals)
                </option>
                <option value="mixed">
                  Mixed; some structure but frequent off-days
                </option>
                <option value="solid">
                  Relatively solid; basic structure most days
                </option>
              </select>
            </div>

            {/* Pain */}
            <div className="space-y-1">
              <label className="text-sm font-medium block">
                Ongoing pain / discomfort
              </label>
              <select
                className={inputBase}
                value={pain}
                onChange={(e) => setPain(e.target.value)}
              >
                <option value="none">None or very rare</option>
                <option value="sometimes">Sometimes, not very limiting</option>
                <option value="often">Often, noticeable most weeks</option>
                <option value="limits">
                  Limits what I can do or daily tasks
                </option>
              </select>
            </div>

            {/* Conditions */}
            <div className="space-y-1">
              <label className="text-sm font-medium block">
                Known medical conditions (self-reported)
              </label>
              <div className="flex flex-wrap gap-2 text-xs">
                <button
                  type="button"
                  className={`px-3 py-1 rounded-full border ${
                    conditions.heart
                      ? "bg-red-100 border-red-300 text-red-700"
                      : "bg-gray-50 border-gray-300 text-gray-700"
                  }`}
                  onClick={() => toggleCondition("heart")}
                >
                  Heart / cardiovascular
                </button>
                <button
                  type="button"
                  className={`px-3 py-1 rounded-full border ${
                    conditions.metabolic
                      ? "bg-amber-100 border-amber-300 text-amber-700"
                      : "bg-gray-50 border-gray-300 text-gray-700"
                  }`}
                  onClick={() => toggleCondition("metabolic")}
                >
                  Metabolic / blood-sugar
                </button>
                <button
                  type="button"
                  className={`px-3 py-1 rounded-full border ${
                    conditions.joint
                      ? "bg-blue-100 border-blue-300 text-blue-700"
                      : "bg-gray-50 border-gray-300 text-gray-700"
                  }`}
                  onClick={() => toggleCondition("joint")}
                >
                  Joint / orthopedic
                </button>
                <button
                  type="button"
                  className={`px-3 py-1 rounded-full border ${
                    conditions.other
                      ? "bg-purple-100 border-purple-300 text-purple-700"
                      : "bg-gray-50 border-gray-300 text-gray-700"
                  }`}
                  onClick={() => toggleCondition("other")}
                >
                  Other / not listed
                </button>
              </div>
              <p className="text-[11px] text-gray-400">
                This is not a full medical history—just a quick orientation for a coach.
              </p>
            </div>

            {/* Extra notes */}
            <div className="space-y-1">
              <label className="text-sm font-medium block">
                Anything you want your coach to know?
              </label>
              <textarea
                className={`${inputBase} min-h-[80px]`}
                placeholder="e.g. Past injuries, schedule constraints, preferences, fears around training, etc."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg text-sm transition"
            >
              Generate Coach Summary
            </button>

            {error && (
              <p className="mt-3 bg-red-100 text-red-600 p-3 rounded-lg text-sm">
                {error}
              </p>
            )}
          </form>

          {/* RIGHT: SUMMARY */}
          <div className="bg-gray-50 rounded-lg shadow-inner p-4 flex flex-col">
            <h3 className="text-lg font-semibold mb-2">
              Coach-Facing Summary
            </h3>

            {!summary && (
              <p className="text-sm text-gray-500">
                Fill out the intake on the left and click{" "}
                <span className="font-medium">“Generate Coach Summary”</span> to
                see a structured overview here that you can copy into notes.
              </p>
            )}

            {summary && (
              <>
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="text-xs uppercase tracking-wide text-gray-400">
                      Risk / caution tag
                    </p>
                    <p className="text-sm text-gray-700">
                      {summary.riskTag.description}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-semibold ${badgeClass(
                      summary.riskTag.level
                    )}`}
                  >
                    {summary.riskTag.label}
                  </span>
                </div>

                <div className="mb-3">
                  <p className="text-xs uppercase tracking-wide text-gray-400 mb-1">
                    Focus areas
                  </p>
                  <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
                    {summary.focusAreas.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="mb-3">
                  <p className="text-xs uppercase tracking-wide text-gray-400 mb-1">
                    Quick coach flags
                  </p>
                  <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
                    {summary.quickFlags.map((flag, idx) => (
                      <li key={idx}>{flag}</li>
                    ))}
                  </ul>
                </div>

                <div className="mb-3">
                  <p className="text-xs uppercase tracking-wide text-gray-400 mb-1">
                    Narrative summary (copy-paste for notes)
                  </p>
                  <div className="bg-white border border-gray-200 rounded-md p-3 text-sm text-gray-800 whitespace-pre-wrap">
                    {summary.coachSummary}
                  </div>
                </div>

                <p className="text-[11px] text-gray-400 mt-auto pt-2 border-t border-gray-200">
                  This module turns self-reported information into a concise
                  coaching snapshot. It does not replace medical clearance or
                  individualized clinical advice.
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
