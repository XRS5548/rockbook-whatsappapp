"use client";

import { motion } from "framer-motion";
import {
  MessageCircle,
  Users,
  Send,
  Headphones,
  BarChart3,
  Cloud,
  Shield,
  ArrowRight,
  Play,
  Zap,
  CheckCircle2,
  Phone,
  Bot,
  Workflow,
  Infinity,
} from "lucide-react";
import Navbar from "@/components/home/Navbar";
import Link from "next/link";

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const features = [
  {
    icon: Users,
    title: "Customer Management",
    description:
      "Organize, segment, and manage your WhatsApp contacts with smart lists, tags, and CRM integration.",
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
  },
  {
    icon: Send,
    title: "Bulk Template Send",
    description:
      "Send personalized WhatsApp templates to thousands at once. Schedule campaigns and track delivery in real-time.",
    color: "text-teal-400",
    bg: "bg-teal-500/10",
  },
  {
    icon: Headphones,
    title: "Support Inbox",
    description:
      "Unified team inbox with assignment, labels, quick replies, and collaboration tools for faster resolution.",
    color: "text-cyan-400",
    bg: "bg-cyan-500/10",
  },
  {
    icon: BarChart3,
    title: "Analytics Dashboard",
    description:
      "Deep insights into message delivery, read rates, response times, and campaign performance metrics.",
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
  },
  {
    icon: Cloud,
    title: "WhatsApp Cloud API",
    description:
      "Native Meta Cloud API integration. No third-party proxies. Direct, secure, and blazing fast message delivery.",
    color: "text-teal-400",
    bg: "bg-teal-500/10",
  },
  {
    icon: Shield,
    title: "Enterprise Security",
    description:
      "End-to-end encryption, SOC 2 compliance, role-based access control, and audit logs for peace of mind.",
    color: "text-cyan-400",
    bg: "bg-cyan-500/10",
  },
];

const stats = [
  { value: "10M+", label: "Messages Sent" },
  { value: "5K+", label: "Active Businesses" },
  { value: "99.9%", label: "Uptime" },
  { value: "<1s", label: "Avg Response" },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#0a0a0f] text-white font-sans overflow-x-hidden selection:bg-emerald-500/30">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-6 overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-emerald-500/8 rounded-full blur-[120px]" />
          <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-teal-500/8 rounded-full blur-[120px]" />
        </div>

        <motion.div
          className="relative max-w-5xl mx-auto text-center"
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
        >
          <motion.div
            variants={fadeInUp}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-medium mb-8"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Now with AI-powered templates
          </motion.div>

          <motion.h1
            variants={fadeInUp}
            className="text-5xl md:text-7xl font-bold tracking-tight mb-6 leading-[1.1]"
          >
            Manage WhatsApp
            <br />
            <span className="bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 bg-clip-text text-transparent">
              Like a Pro
            </span>
          </motion.h1>

          <motion.p
            variants={fadeInUp}
            className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            RockBook is the ultimate SaaS platform for businesses to manage
            customers, send bulk templates, and deliver seamless support — all
            through WhatsApp Cloud API.
          </motion.p>

          <motion.div
            variants={fadeInUp}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link href={"/register"}>
              <button className="group px-8 py-4 text-base font-semibold bg-gradient-to-r from-emerald-500 to-teal-600 rounded-xl hover:shadow-xl hover:shadow-emerald-500/25 transition-all flex items-center gap-2">
                Start Free — No Credit Card
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </Link>
            <button className="px-8 py-4 text-base font-medium border border-white/10 rounded-xl hover:bg-white/5 transition-all flex items-center gap-2">
              <Play className="w-5 h-5" />
              Watch Demo
            </button>
          </motion.div>
        </motion.div>
      </section>

      {/* Stats Bar */}
      <motion.section
        className="py-14 border-y border-white/5"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {stats.map((stat) => (
            <div key={stat.label}>
              <div className="text-3xl md:text-4xl font-bold text-white">
                {stat.value}
              </div>
              <div className="text-sm text-gray-500 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </motion.section>

      {/* Features Grid */}
      <section id="features" className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Everything you need to scale
            </h2>
            <p className="text-gray-400 max-w-xl mx-auto">
              Powerful tools designed for modern businesses that want to dominate
              WhatsApp customer engagement.
            </p>
          </motion.div>

          <motion.div
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {features.map((feature) => (
              <motion.div
                key={feature.title}
                variants={fadeInUp}
                className="group p-6 rounded-2xl bg-white/[0.03] border border-white/5 hover:border-emerald-500/30 hover:bg-white/[0.05] transition-all duration-300 cursor-pointer"
              >
                <div
                  className={`w-12 h-12 rounded-xl ${feature.bg} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}
                >
                  <feature.icon className={`w-6 h-6 ${feature.color}`} />
                </div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24 px-6 bg-white/[0.02]">
        <div className="max-w-6xl mx-auto">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              How RockBook Works
            </h2>
            <p className="text-gray-400 max-w-xl mx-auto">
              Get started in minutes, not days. Three simple steps to transform
              your WhatsApp communication.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: "01",
                title: "Connect WhatsApp",
                description:
                  "Link your WhatsApp Business account with our native Meta Cloud API integration in under 2 minutes.",
              },
              {
                step: "02",
                title: "Import Contacts",
                description:
                  "Upload your customer list or sync from your CRM. Segment audiences with smart tags and filters.",
              },
              {
                step: "03",
                title: "Launch Campaigns",
                description:
                  "Create templates, schedule bulk sends, and manage conversations from one powerful dashboard.",
              },
            ].map((item, index) => (
              <motion.div
                key={item.step}
                className="relative p-8 rounded-2xl bg-white/[0.03] border border-white/5"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.15 }}
              >
                <div className="text-5xl font-bold text-white/5 absolute top-6 right-6">
                  {item.step}
                </div>
                <div className="w-10 h-10 rounded-full bg-gradient-to-r from-emerald-500 to-teal-600 flex items-center justify-center text-sm font-bold mb-6">
                  {item.step}
                </div>
                <h3 className="text-xl font-semibold mb-3">{item.title}</h3>
                <p className="text-gray-400 leading-relaxed">
                  {item.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section — Updated */}
      <section id="pricing" className="py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Simple pricing, no subscriptions
            </h2>
            <p className="text-gray-400 max-w-xl mx-auto">
              Start completely free. Pay once only for advanced superpowers.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Free Plan */}
            <motion.div
              className="relative p-8 rounded-2xl border border-white/5 bg-white/[0.03]"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0 }}
            >
              <div className="flex items-center gap-2 mb-4">
                <Infinity className="w-5 h-5 text-emerald-400" />
                <span className="text-sm font-medium text-emerald-400">
                  Free Forever
                </span>
              </div>
              <h3 className="text-2xl font-bold mb-1">Free</h3>
              <p className="text-sm text-gray-400 mb-6">
                Everything you need to get started
              </p>
              <div className="flex items-baseline gap-1 mb-6">
                <span className="text-5xl font-bold">₹0</span>
                <span className="text-gray-500">/lifetime</span>
              </div>
              <ul className="space-y-3 mb-8">
                {[
                  "Unlimited contacts",
                  "Unlimited messages",
                  "Bulk template sending",
                  "Support inbox",
                  "Basic analytics",
                  "Team collaboration",
                  "WhatsApp Cloud API",
                ].map((feature) => (
                  <li
                    key={feature}
                    className="flex items-center gap-2 text-sm text-gray-300"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>
              <button className="w-full py-3 rounded-xl font-semibold border border-white/10 hover:bg-white/5 transition-all">
                Get Started Free
              </button>
            </motion.div>

            {/* Pro Plan */}
            <motion.div
              className="relative p-8 rounded-2xl border border-emerald-500/30 bg-gradient-to-b from-emerald-500/10 to-transparent"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full text-xs font-bold">
                One-Time Payment Only
              </div>
              <div className="flex items-center gap-2 mb-4 mt-2">
                <Zap className="w-5 h-5 text-amber-400" />
                <span className="text-sm font-medium text-amber-400">
                  Pro Upgrade
                </span>
              </div>
              <h3 className="text-2xl font-bold mb-1">RockBook Pro</h3>
              <p className="text-sm text-gray-400 mb-6">
                Unlock advanced automation & AI
              </p>
              <div className="flex items-baseline gap-1 mb-2">
                <span className="text-5xl font-bold">₹19,700</span>
              </div>
              <p className="text-xs text-gray-500 mb-6">
                One-time payment. No monthly fees. Lifetime access.
              </p>
              <ul className="space-y-3 mb-8">
                {[
                  { icon: Infinity, text: "Everything in Free" },
                  { icon: Phone, text: "WhatsApp Calling Feature" },
                  { icon: Workflow, text: "Advanced Automation Workflows" },
                  { icon: Bot, text: "AI Assistant Implementation" },
                  { icon: BarChart3, text: "Advanced Analytics & Reports" },
                  { icon: Shield, text: "Priority Support" },
                  { icon: Cloud, text: "Custom API Webhooks" },
                ].map((feature) => (
                  <li
                    key={feature.text}
                    className="flex items-center gap-2 text-sm text-gray-200"
                  >
                    <feature.icon className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    {feature.text}
                  </li>
                ))}
              </ul>
              <button className="w-full py-3 rounded-xl font-semibold bg-gradient-to-r from-emerald-500 to-teal-600 hover:shadow-lg hover:shadow-emerald-500/25 transition-all flex items-center justify-center gap-2">
                Unlock Pro Now
                <ArrowRight className="w-4 h-4" />
              </button>
            </motion.div>
          </div>

          {/* Trust badge below pricing */}
          <motion.div
            className="mt-10 text-center"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <p className="text-sm text-gray-500">
              No hidden charges. No recurring billing. Pay once, use forever.
            </p>
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6">
        <motion.div
          className="max-w-4xl mx-auto text-center p-12 md:p-16 rounded-3xl bg-gradient-to-br from-emerald-500/10 via-teal-500/5 to-transparent border border-emerald-500/20 relative overflow-hidden"
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="absolute inset-0 bg-[url(\'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiMzNDM1NDAiIGZpbGwtb3BhY2l0eT0iMC4xIj48cGF0aCBkPSJNMzYgMzRoLTJ2LTRoMnY0em0wLTZ2LTRoLTJ2NGgyem0tNiA2aC00djJoNHYtMnptMC02di00aC00djRoNHptLTYgNmgtNHYyaDR2LTJ6bTAtNnYtNGgtNHY0aDR6Ii8+PC9nPjwvZz48L3N2Zz4=\')] opacity-30" />
          <div className="relative z-10">
            <Zap className="w-12 h-12 text-emerald-400 mx-auto mb-6" />
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Ready to rock your WhatsApp?
            </h2>
            <p className="text-gray-400 mb-8 max-w-lg mx-auto">
              Join 5,000+ businesses already using RockBook to scale their
              customer communication — completely free.
            </p>
            <button className="px-8 py-4 text-base font-semibold bg-gradient-to-r from-emerald-500 to-teal-600 rounded-xl hover:shadow-xl hover:shadow-emerald-500/25 transition-all">
              Get Started for Free
            </button>
            <p className="text-xs text-gray-500 mt-4">
              No credit card required. Upgrade to Pro anytime.
            </p>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-white/5">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-12">
            <div className="md:col-span-1">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center">
                  <MessageCircle className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold">RockBook</span>
              </div>
              <p className="text-sm text-gray-500 leading-relaxed">
                The modern way to manage WhatsApp business communication at
                scale. Free forever, Pro when you need it.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-sm">Product</h4>
              <ul className="space-y-2 text-sm text-gray-500">
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Features
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Pricing
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Templates
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    API
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-sm">Resources</h4>
              <ul className="space-y-2 text-sm text-gray-500">
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Documentation
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Blog
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Changelog
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Status
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-sm">Company</h4>
              <ul className="space-y-2 text-sm text-gray-500">
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    About
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Contact
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Privacy
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Terms
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="text-sm text-gray-600">
              © 2026 RockBook. All rights reserved.
            </div>
            <div className="flex items-center gap-4">
              <a
                href="#"
                className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors"
              >
                <svg
                  className="w-4 h-4 text-gray-400"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z" />
                </svg>
              </a>
              <a
                href="#"
                className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors"
              >
                <svg
                  className="w-4 h-4 text-gray-400"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </footer>
    </main>
  );
}