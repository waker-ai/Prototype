<template>
  <!-- 根容器 -->
  <div class="h-screen w-full bg-neo-white text-black font-sans selection:bg-neo-pink selection:text-white flex flex-col overflow-hidden relative">

    <!-- ==================== 顶部导航 ==================== -->
    <header class="flex-none h-20 bg-white border-b-4 border-black flex items-center justify-between px-6 shadow-neo-sm z-30">
      <div class="flex items-center gap-4">
        <div class="bg-black p-2 transform -rotate-3 hover:rotate-0 transition-transform duration-300">
          <iconify-icon icon="mdi:car-electric" class="text-neo-lime text-3xl"></iconify-icon>
        </div>
        <h1 class="text-3xl font-display font-black italic tracking-tighter">
          DATA<span class="text-transparent bg-clip-text bg-gradient-to-r from-neo-purple to-neo-pink">FORGE</span>
        </h1>
      </div>

      <div class="hidden md:flex flex-1 max-w-xl mx-8 relative group">
        <input type="text" placeholder="搜索 API 文档、硬件规格或进度..." class="w-full h-12 border-4 border-black px-4 font-bold placeholder:text-gray-400 focus:outline-none focus:shadow-neo transition-all bg-gray-50">
        <div class="absolute right-4 top-1/2 -translate-y-1/2 bg-gray-200 border-2 border-black px-2 text-xs font-black rounded-sm">/</div>
      </div>

      <div class="flex items-center gap-4">
        <!-- AI 助手开关 -->
        <button @click="toggleAssistant"
                :class="['h-10 px-4 border-4 border-black flex items-center gap-2 font-black transition-all', showAssistant ? 'bg-neo-pink text-white translate-x-[2px] translate-y-[2px] shadow-none' : 'bg-white hover:bg-gray-100 shadow-neo-sm']">
          <iconify-icon icon="mdi:robot-excited-outline" class="text-2xl"></iconify-icon>
          <span class="hidden md:inline">风险预警</span>
        </button>

        <button class="w-10 h-10 border-4 border-black bg-neo-yellow flex items-center justify-center shadow-neo-sm hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all">
          <iconify-icon icon="mdi:bell" class="text-xl"></iconify-icon>
        </button>
        <div class="flex items-center gap-3 border-4 border-black bg-white px-3 py-1 shadow-neo-sm cursor-pointer hover:bg-neo-blue hover:text-white transition-colors group">
          <div class="w-8 h-8 rounded-full border-2 border-black bg-gray-100 overflow-hidden flex items-center justify-center">
            <iconify-icon icon="mdi:account-tie" class="text-3xl"></iconify-icon>
          </div>
          <span class="font-black uppercase">项目总监</span>
        </div>
      </div>
    </header>

    <!-- ==================== 主体内容 ==================== -->
    <div class="flex flex-1 overflow-hidden relative">

      <!-- [左侧] 仓库列表 -->
      <aside class="w-80 bg-white border-r-4 border-black flex flex-col z-20 h-full hidden lg:flex">
        <div class="p-5 border-b-4 border-black bg-neo-lime flex-none">
          <h2 class="font-black text-lg uppercase flex items-center gap-2">
            <iconify-icon icon="mdi:source-repository"></iconify-icon> 核心项目 ({{ repositories.length }})
          </h2>
        </div>
        <div class="flex-1 overflow-y-auto p-4 space-y-4 bg-dots custom-scrollbar">
          <div v-for="repo in repositories" :key="repo.id" @click="switchRepo(repo.id)"
               :class="['relative p-4 border-4 border-black cursor-pointer transition-all duration-200 group', currentRepoId === repo.id ? 'bg-black text-white shadow-none translate-x-[3px] translate-y-[3px]' : 'bg-white hover:-translate-y-1 hover:shadow-neo']">
            <div v-if="currentRepoId === repo.id" class="absolute top-0 right-0 w-4 h-4 bg-neo-pink border-l-2 border-b-2 border-white"></div>
            <div class="flex justify-between items-start mb-2">
              <span class="font-black text-lg tracking-tight">{{ repo.name }}</span>
              <iconify-icon :icon="repo.isPrivate ? 'mdi:lock' : 'mdi:earth'" class="opacity-70"></iconify-icon>
            </div>
            <p :class="['text-xs font-bold leading-relaxed', currentRepoId === repo.id ? 'text-gray-400' : 'text-gray-500']">{{ repo.desc }}</p>
            <div class="mt-4 flex items-center gap-3 text-xs font-mono font-bold">
              <span class="flex items-center gap-1"><div :class="['w-2 h-2 rounded-full', repo.status === 'online' ? 'bg-green-500' : 'bg-red-500']"></div>{{ repo.status === 'online' ? '实时协同' : '离线' }}</span>
              <span>更新于 {{ repo.lastUpdate }}</span>
            </div>
          </div>
        </div>
      </aside>

      <!-- [中] 工作区 -->
      <main class="flex-1 flex flex-col bg-gray-50 h-full overflow-hidden relative">
        <!-- 头部信息 -->
        <div class="bg-white border-b-4 border-black p-6 z-10 flex-none">
          <div class="flex justify-between items-start mb-6">
            <div>
              <div class="flex items-center gap-2 text-sm font-black text-gray-500 mb-1">
                <span>整车研发部</span> / <span class="text-black bg-neo-yellow px-1">{{ currentRepo.name }}</span>
              </div>
              <h2 class="text-4xl font-display font-black text-black uppercase tracking-tight">{{ currentRepo.name }}</h2>
            </div>
          </div>

          <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div class="flex items-center gap-4">
              <!-- 分支下拉菜单 -->
              <div class="relative z-30">
                <button @click="showBranchMenu = !showBranchMenu" class="btn-neo bg-neo-pink text-black flex items-center gap-2 min-w-[220px] justify-between">
                  <div class="flex items-center gap-2"><iconify-icon icon="mdi:source-branch" class="text-lg"></iconify-icon><span>{{ currentBranch }}</span></div>
                  <iconify-icon icon="mdi:chevron-down" class="transition-transform" :class="showBranchMenu ? 'rotate-180' : ''"></iconify-icon>
                </button>
                <transition name="scale-fade">
                  <div v-if="showBranchMenu" class="absolute top-full left-0 mt-2 w-80 bg-white border-4 border-black shadow-neo">
                    <!-- 新建分支按钮 -->
                    <div class="p-2 border-b-4 border-black bg-neo-yellow">
                      <button @click="openCreateBranchModal" class="w-full py-2 bg-black text-white font-black uppercase text-xs flex items-center justify-center gap-2 hover:bg-gray-800 transition-colors">
                        <iconify-icon icon="mdi:plus-circle"></iconify-icon> 新建乙方分支
                      </button>
                    </div>
                    <div class="p-2 bg-gray-100 border-b-2 border-black">
                      <div class="text-xs font-black text-gray-500 uppercase mb-1">切换数据视图</div>
                    </div>
                    <div class="max-h-64 overflow-y-auto custom-scrollbar">
                      <div v-for="branch in currentRepo.branches" :key="branch.name" @click="switchBranch(branch.name)" class="px-4 py-3 border-b-2 border-gray-100 hover:bg-neo-lime cursor-pointer flex items-center justify-between group">
                        <div class="flex flex-col"><span class="font-black">{{ branch.name }}</span><span class="text-xs text-gray-500 font-bold group-hover:text-black">{{ branch.desc }}</span></div>
                        <iconify-icon v-if="currentBranch === branch.name" icon="mdi:check-bold"></iconify-icon>
                      </div>
                    </div>
                  </div>
                </transition>
              </div>
              <!-- HEAD Info -->
              <div class="hidden lg:flex items-center gap-2 text-xs font-bold text-gray-600 bg-white border-2 border-gray-200 px-3 py-2 rounded-sm">
                <span class="bg-black text-white px-1 font-mono rounded-sm">HEAD</span>
                <span class="truncate max-w-[200px]">{{ latestCommit.message }}</span>
              </div>
            </div>

            <!-- Tabs -->
            <nav class="flex border-4 border-black bg-white shadow-neo-sm">
              <button v-for="tab in tabs" :key="tab.id" @click="switchTab(tab.id)"
                      :class="['px-6 py-2 font-black text-sm uppercase flex items-center gap-2 border-r-4 border-black last:border-r-0 hover:bg-gray-100 transition-colors', currentTab === tab.id ? 'bg-neo-yellow' : 'bg-white']">
                <iconify-icon :icon="tab.icon"></iconify-icon> {{ tab.name }}
              </button>
            </nav>
          </div>
        </div>

        <!-- 内容区域 -->
        <div class="flex-1 overflow-y-auto p-6 md:p-8 custom-scrollbar relative">
          <!-- TAB: Code -->
          <div v-if="currentTab === 'code'" class="space-y-8">
            <div v-if="!selectedTable" class="animate-in fade-in slide-in-from-bottom-2 duration-300">
              <!-- Table List -->
              <div class="border-4 border-black bg-white shadow-neo">
                <div class="bg-neo-lime border-b-4 border-black p-3 flex justify-between items-center">
                  <div class="font-black uppercase flex items-center gap-2"><iconify-icon icon="mdi:table-multiple"></iconify-icon> 数据资产清单 ({{ filteredTables.length }})</div>
                  <div class="text-xs font-bold border-2 border-black bg-white px-2">当前视角: {{ currentBranch }}</div>
                </div>
                <div class="divide-y-4 divide-black">
                  <div v-if="filteredTables.length === 0" class="p-8 text-center text-gray-400 font-black">该分支下暂无数据权限</div>
                  <div v-for="table in filteredTables" :key="table.id" @click="openTable(table)" class="group flex items-center justify-between p-4 hover:bg-neo-yellow/20 cursor-pointer transition-colors">
                    <div class="flex items-center gap-4">
                      <iconify-icon icon="mdi:table" class="text-2xl text-gray-400 group-hover:text-black transition-colors"></iconify-icon>
                      <div>
                        <div class="flex items-center gap-2">
                          <span class="font-black text-lg group-hover:underline decoration-4 decoration-neo-lime">{{ table.name }}</span>
                          <span class="bg-gray-100 border border-black text-[10px] px-1 font-mono text-gray-500">{{ table.techName }}</span>
                        </div>
                        <p class="text-xs font-bold text-gray-500 mt-1">{{ table.desc }}</p>
                        <!-- 列级过滤提示 -->
                        <div v-if="hasColumnFilter(table.id)" class="mt-1 inline-flex items-center gap-1 text-[10px] font-black bg-neo-pink text-white px-1 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                          <iconify-icon icon="mdi:eye-off"></iconify-icon> 已开启隐私列屏蔽
                        </div>
                      </div>
                    </div>
                    <div class="text-right hidden sm:block">
                      <p class="text-xs font-bold text-gray-400 group-hover:text-black">{{ table.lastUpdate }}</p>
                      <p class="text-[10px] text-gray-300 font-bold group-hover:text-neo-blue">点击查看详情</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Table Detail View -->
            <div v-else class="h-full flex flex-col animate-in fade-in zoom-in-95 duration-200">
              <div class="flex items-center justify-between mb-4">
                <button @click="selectedTable = null" class="btn-neo bg-white flex items-center gap-2 hover:bg-gray-100"><iconify-icon icon="mdi:arrow-left"></iconify-icon> 返回列表</button>
                <div class="text-right"><h2 class="text-2xl font-black uppercase">{{ selectedTable.name }}</h2><p class="text-xs font-bold text-gray-500">{{ selectedTable.techName }}</p></div>
              </div>
              <div class="border-4 border-black bg-white shadow-neo overflow-hidden flex flex-col">
                <!-- Grid Content -->
                <div class="overflow-auto max-h-[600px] custom-scrollbar">
                  <table class="w-full text-left text-sm border-collapse">
                    <thead class="bg-black text-white sticky top-0 z-10">
                    <tr>
                      <th class="p-3 font-black uppercase border-r-2 border-white last:border-r-0 w-12 text-center">#</th>
                      <th v-for="header in getMockHeaders(selectedTable.id)" :key="header" class="p-3 font-black uppercase border-r-2 border-white last:border-r-0 whitespace-nowrap">{{ header }}</th>
                    </tr>
                    </thead>
                    <tbody class="divide-y-2 divide-black">
                    <tr v-for="(row, idx) in getMockData(selectedTable.id)" :key="idx" class="hover:bg-neo-yellow/30 transition-colors">
                      <td class="p-3 font-mono font-bold border-r-2 border-black text-center text-gray-500 bg-gray-50">{{ idx + 1 }}</td>
                      <td v-for="header in getMockHeaders(selectedTable.id)" :key="header" class="p-3 font-bold border-r-2 border-black last:border-r-0 whitespace-nowrap">
                        <span v-if="header.includes('状态') || header.includes('Status')"
                              :class="['px-2 py-0.5 border border-black text-xs font-black',
                                row[header] === 'Blocked' ? 'bg-red-500 text-white' :
                                row[header] === 'Delayed' ? 'bg-neo-yellow text-black' : 'bg-green-100 text-green-800']">
                          {{ row[header] }}
                        </span>
                        <span v-else>{{ row[header] }}</span>
                      </td>
                    </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          <!-- TAB: History -->
          <div v-if="currentTab === 'history'" class="max-w-5xl mx-auto h-full flex flex-col">
            <!-- L1: 提交列表 -->
            <div v-if="!selectedCommit" class="animate-in fade-in slide-in-from-bottom-4 pb-8">
              <div class="relative pl-8 border-l-4 border-black space-y-8">
                <div v-for="(group, date) in groupedCommits" :key="date">
                  <div class="absolute -left-[18px] mt-1">
                    <div class="w-8 h-8 bg-black flex items-center justify-center text-white border-4 border-neo-white rounded-full"><iconify-icon icon="mdi:calendar" class="text-xs"></iconify-icon></div>
                  </div>
                  <h3 class="mb-4 text-xl font-black uppercase bg-black text-white inline-block px-3 py-1 transform -rotate-1 shadow-neo-sm ml-4">{{ date }}</h3>
                  <div class="space-y-4 ml-4">
                    <div v-for="commit in group" :key="commit.hash"
                         @click="viewCommitDetail(commit)"
                         class="bg-white border-4 border-black p-4 shadow-neo hover:translate-x-1 hover:shadow-none transition-all relative cursor-pointer group">
                      <div class="absolute -top-3 -right-3">
                        <span :class="['px-2 py-1 text-xs font-black border-2 border-black uppercase', getBranchColor(commit.branch)]">{{ commit.branch }}</span>
                      </div>
                      <div class="flex items-start gap-4">
                        <div class="w-12 h-12 border-2 border-black bg-gray-200 flex items-center justify-center font-black text-gray-500 group-hover:bg-neo-yellow group-hover:text-black transition-colors text-lg">
                          {{ commit.author.substring(0,1).toUpperCase() }}
                        </div>
                        <div class="flex-1">
                          <h4 class="font-black text-xl group-hover:underline decoration-4 decoration-neo-blue">{{ commit.message }}</h4>
                          <div class="flex items-center gap-4 text-xs font-bold text-gray-500 mt-2">
                            <span class="text-black bg-gray-100 px-2 py-0.5 border border-black"><iconify-icon icon="mdi:account" class="inline mr-1"></iconify-icon>{{ commit.author }}</span>
                            <span><iconify-icon icon="mdi:clock-outline" class="inline mr-1"></iconify-icon>{{ commit.time }}</span>
                            <span class="text-neo-blue bg-blue-50 px-2 py-0.5 border border-black"><iconify-icon icon="mdi:file-document-edit-outline" class="inline mr-1"></iconify-icon>{{ commit.changes.length }} 处变更</span>
                          </div>
                        </div>
                        <div class="self-center">
                          <iconify-icon icon="mdi:chevron-right" class="text-4xl text-gray-300 group-hover:text-black"></iconify-icon>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- L2: 提交详情 -->
            <div v-else class="flex flex-col h-full animate-in fade-in slide-in-from-right-4">
              <div class="flex items-center justify-between mb-6 bg-white border-4 border-black p-4 shadow-neo-sm">
                <div class="flex items-center gap-4">
                  <button @click="selectedCommit = null" class="btn-neo bg-white hover:bg-gray-100 flex items-center gap-2">
                    <iconify-icon icon="mdi:arrow-left"></iconify-icon> 返回历史
                  </button>
                  <div class="border-l-4 border-gray-300 pl-4 h-10 flex flex-col justify-center">
                    <h2 class="text-xl font-black truncate max-w-md">{{ selectedCommit.message }}</h2>
                    <div class="text-xs font-bold text-gray-500">
                      提交号: <span class="font-mono bg-gray-100 px-1 border border-black">{{ selectedCommit.hash }}</span>
                      • 操作人: {{ selectedCommit.author }}
                    </div>
                  </div>
                </div>
              </div>

              <div class="bg-white border-4 border-black shadow-neo flex-1 overflow-hidden flex flex-col">
                <div class="bg-neo-blue border-b-4 border-black p-3 text-white font-black uppercase flex justify-between items-center">
                  <span>变更清单 (按执行顺序)</span>
                  <span class="bg-black text-white px-2 py-0.5 text-xs">{{ selectedCommit.changes.length }} 个操作</span>
                </div>

                <div class="overflow-y-auto p-4 space-y-3 custom-scrollbar flex-1 bg-dots">
                  <div v-for="(change, index) in selectedCommit.changes" :key="index"
                       @click="openChangeDetail(change)"
                       class="bg-white border-4 border-black p-4 flex items-center justify-between hover:bg-neo-yellow cursor-pointer transition-transform hover:-translate-y-1 hover:shadow-neo-sm group">
                    <div class="flex items-center gap-4">
                      <div class="font-black text-2xl text-gray-200 w-8 text-center group-hover:text-black">{{ index + 1 }}</div>
                      <div :class="['w-10 h-10 border-2 border-black flex items-center justify-center text-xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]', getChangeTypeStyle(change.type).bg]">
                        <iconify-icon :icon="getChangeTypeStyle(change.type).icon"></iconify-icon>
                      </div>
                      <div>
                        <div class="flex items-center gap-2">
                          <span class="font-black text-lg">{{ change.table }}</span>
                          <span :class="['text-[10px] border-2 border-black px-1 font-bold uppercase text-black', getChangeTypeStyle(change.type).bg]">
                            {{ getChangeTypeLabel(change.type) }}
                          </span>
                        </div>
                        <p class="text-sm font-bold text-gray-600 mt-1">{{ change.summary }}</p>
                      </div>
                    </div>
                    <button class="btn-neo bg-white text-xs py-1 px-3 hidden md:block group-hover:bg-black group-hover:text-white">查看详情</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <!-- [右侧] AI 助手 -->
      <transition name="slide-right">
        <aside v-if="showAssistant" class="w-[400px] border-l-4 border-black bg-white flex flex-col z-40 absolute right-0 h-full shadow-[-4px_0px_0px_rgba(0,0,0,0.1)]">
          <!-- AI Header -->
          <div class="p-4 bg-neo-pink border-b-4 border-black flex justify-between items-center">
            <div class="flex items-center gap-2 text-white">
              <iconify-icon icon="mdi:robot-excited" class="text-2xl"></iconify-icon>
              <h2 class="font-black text-xl uppercase">Data Forge AI</h2>
            </div>
            <button @click="showAssistant = false" class="w-8 h-8 bg-black text-white flex items-center justify-center hover:bg-gray-800 border-2 border-white">
              <iconify-icon icon="mdi:close" class="text-xl"></iconify-icon>
            </button>
          </div>

          <!-- Chat History -->
          <div class="flex-1 overflow-y-auto p-4 space-y-4 bg-dots custom-scrollbar" ref="chatContainer">
            <div v-for="(msg, index) in chatMessages" :key="index" :class="['flex', msg.role === 'user' ? 'justify-end' : 'justify-start']">
              <div :class="['max-w-[90%] border-4 border-black p-3 shadow-neo-sm text-sm font-bold',
                           msg.role === 'user' ? 'bg-neo-yellow text-black rounded-tl-xl rounded-bl-xl rounded-br-xl' : 'bg-white text-gray-800 rounded-tr-xl rounded-bl-xl rounded-br-xl']">
                <div v-if="msg.role === 'ai'" class="flex items-center gap-2 mb-2 pb-2 border-b-2 border-gray-100 text-neo-pink font-black text-xs uppercase">
                  <iconify-icon icon="mdi:robot"></iconify-icon> AI 助手
                </div>
                <div v-html="msg.content" class="leading-relaxed"></div>
              </div>
            </div>

            <!-- Loading Indicator -->
            <div v-if="isAnalyzing" class="flex justify-start">
              <div class="bg-white border-4 border-black p-3 shadow-neo-sm flex items-center gap-2">
                <iconify-icon icon="mdi:loading" class="animate-spin text-xl"></iconify-icon>
                <span class="font-bold text-xs">正在透视代码活跃度...</span>
              </div>
            </div>
          </div>

          <!-- Input Area -->
          <div class="p-4 border-t-4 border-black bg-gray-50">
            <div class="flex gap-2">
              <input v-model="chatInput" @keyup.enter="sendMessage" type="text" placeholder="输入指令 (如: 分析进度)"
                     class="flex-1 border-4 border-black px-3 py-2 font-bold focus:outline-none focus:bg-white focus:shadow-neo transition-all text-sm">
              <button @click="sendMessage" class="px-3 bg-black text-white border-4 border-black hover:bg-neo-lime hover:text-black transition-colors">
                <iconify-icon icon="mdi:send" class="text-xl"></iconify-icon>
              </button>
            </div>
            <div class="mt-2 flex flex-wrap gap-2">
              <button @click="quickAsk('分析供应链进度')" class="text-[10px] font-black uppercase bg-gray-200 px-2 py-1 border-2 border-black hover:bg-neo-yellow cursor-pointer">分析供应链进度</button>
              <button @click="quickAsk('检测异常变更')" class="text-[10px] font-black uppercase bg-gray-200 px-2 py-1 border-2 border-black hover:bg-neo-pink hover:text-white cursor-pointer">检测异常变更</button>
            </div>
          </div>
        </aside>
      </transition>

      <!-- 变更详情 Modal (保持不变) -->
      <div v-if="selectedChangeItem" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" @click.self="selectedChangeItem = null">
        <!-- ... (Modal 内容省略，与之前一致) ... -->
        <div class="bg-white border-4 border-black shadow-neo w-full max-w-2xl max-h-[90vh] flex flex-col animate-in zoom-in-95 duration-200">
          <div class="bg-neo-pink border-b-4 border-black p-4 flex justify-between items-center">
            <h3 class="text-2xl font-black text-black uppercase flex items-center gap-2"><iconify-icon icon="mdi:text-box-search-outline"></iconify-icon> 变更详情</h3>
            <button @click="selectedChangeItem = null" class="w-8 h-8 bg-black text-white flex items-center justify-center border-2 border-white hover:bg-gray-800"><iconify-icon icon="mdi:close" class="text-xl"></iconify-icon></button>
          </div>
          <div class="p-6 overflow-y-auto custom-scrollbar space-y-6">
            <div class="grid grid-cols-2 gap-4">
              <div class="border-2 border-black p-3 bg-gray-50">
                <div class="text-xs font-black text-gray-500 uppercase mb-1">操作对象</div><div class="font-black text-lg">{{ selectedChangeItem.table }}</div>
              </div>
              <div class="border-2 border-black p-3 bg-gray-50">
                <div class="text-xs font-black text-gray-500 uppercase mb-1">操作类型</div>
                <div class="flex items-center gap-2">
                  <div :class="['w-3 h-3 border border-black', getChangeTypeStyle(selectedChangeItem.type).bg]"></div>
                  <span class="font-black">{{ getChangeTypeLabel(selectedChangeItem.type) }}</span>
                </div>
              </div>
            </div>
            <div>
              <h4 class="font-black text-lg border-b-4 border-neo-yellow inline-block mb-2">修改原因</h4>
              <div class="bg-white border-2 border-black p-4 shadow-neo-sm">
                <p class="font-bold text-gray-800">{{ selectedChangeItem.reason }}</p>
                <div class="mt-2 flex gap-2"><span v-for="tag in selectedChangeItem.tags" :key="tag" class="text-xs font-mono bg-gray-200 px-2 py-0.5 border border-black text-gray-600">#{{ tag }}</span></div>
              </div>
            </div>
            <div>
              <h4 class="font-black text-lg border-b-4 border-black inline-block mb-2">Diff 对比</h4>
              <div class="border-2 border-black font-mono text-sm">
                <div class="grid grid-cols-2 border-b-2 border-black bg-gray-100 font-black text-center p-2"><div>Before</div><div>After</div></div>
                <div v-for="(diff, i) in selectedChangeItem.diffs" :key="i" class="grid grid-cols-2 border-b border-gray-200 last:border-0">
                  <div class="p-3 bg-red-50 text-red-700 border-r-2 border-black break-all">{{ diff.before }}</div>
                  <div class="p-3 bg-green-50 text-green-700 break-all">{{ diff.after }}</div>
                </div>
              </div>
            </div>
          </div>
          <div class="p-4 border-t-4 border-black bg-gray-50 text-right"><button @click="selectedChangeItem = null" class="btn-neo bg-black text-white hover:bg-gray-800">关闭</button></div>
        </div>
      </div>
    </div>

    <!-- ==================== [恢复功能] 创建分支模态框 ==================== -->
    <div v-if="showCreateBranchModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div class="bg-white border-4 border-black shadow-neo w-full max-w-5xl max-h-[90vh] flex flex-col animate-in zoom-in-95 duration-200">
        <!-- Modal Header -->
        <div class="bg-neo-yellow border-b-4 border-black p-4 flex justify-between items-center">
          <h3 class="text-2xl font-black text-black uppercase flex items-center gap-2">
            <iconify-icon icon="mdi:source-branch-plus"></iconify-icon> 新建乙方安全分支
          </h3>
          <button @click="closeCreateBranchModal" class="w-8 h-8 bg-black text-white flex items-center justify-center border-2 border-white hover:bg-gray-800"><iconify-icon icon="mdi:close" class="text-xl"></iconify-icon></button>
        </div>

        <!-- Body -->
        <div class="flex-1 overflow-hidden flex flex-col">
          <!-- Step Indicator -->
          <div class="flex border-b-4 border-black">
            <div :class="['flex-1 p-3 text-center font-black uppercase border-r-4 border-black transition-colors', createStep === 1 ? 'bg-black text-white' : 'bg-gray-100 text-gray-400']">1. 分支定义</div>
            <div :class="['flex-1 p-3 text-center font-black uppercase transition-colors', createStep === 2 ? 'bg-black text-white' : 'bg-gray-100 text-gray-400']">2. 列级隐私配置</div>
          </div>

          <!-- Step 1: Info -->
          <div v-if="createStep === 1" class="p-8 space-y-6 flex-1 overflow-y-auto">
            <div>
              <label class="block font-black uppercase mb-2">分支名称 <span class="text-red-500">*</span></label>
              <input v-model="newBranchForm.name" type="text" placeholder="例如: 乙方3_电池供应商" class="w-full border-4 border-black p-3 font-bold focus:shadow-neo focus:outline-none transition-all">
            </div>
            <div>
              <label class="block font-black uppercase mb-2">分支用途</label>
              <textarea v-model="newBranchForm.desc" rows="3" placeholder="例如：提供给宁德时代，仅需开放硬件规格表，并隐藏成本列。" class="w-full border-4 border-black p-3 font-bold focus:shadow-neo focus:outline-none transition-all"></textarea>
            </div>
            <div class="p-4 bg-neo-blue/10 border-4 border-neo-blue">
              <div class="font-black text-neo-blue flex items-center gap-2"><iconify-icon icon="mdi:security"></iconify-icon> 安全提示</div>
              <p class="text-sm font-bold mt-1">创建的分支将作为独立的数据视图。在下一步中，您可以<span class="bg-neo-pink px-1 border border-black text-white">取消勾选敏感列</span>（如底层私钥、采购成本），确保数据安全。</p>
            </div>
          </div>

          <!-- Step 2: Table & Column Selection -->
          <div v-if="createStep === 2" class="flex-1 flex overflow-hidden">
            <!-- Left: Table List -->
            <div class="w-1/3 border-r-4 border-black overflow-y-auto custom-scrollbar bg-gray-50 p-4 space-y-2">
              <div class="text-xs font-black uppercase text-gray-500 mb-2">第一步：勾选要开放的表</div>
              <div v-for="table in allTables" :key="table.id"
                   @click="toggleTableSelection(table.id)"
                   :class="['p-3 border-4 border-black cursor-pointer flex items-center gap-3 transition-all',
                       newBranchForm.selectedTableIds.includes(table.id) ? 'bg-neo-lime shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' : 'bg-white hover:bg-gray-100 opacity-60 grayscale']">
                <div :class="['w-6 h-6 border-2 border-black flex items-center justify-center bg-white']">
                  <iconify-icon v-if="newBranchForm.selectedTableIds.includes(table.id)" icon="mdi:check-bold" class="text-black text-lg"></iconify-icon>
                </div>
                <div class="flex-1 min-w-0">
                  <div class="font-black truncate">{{ table.name }}</div>
                  <div class="text-[10px] text-gray-500 truncate">{{ table.techName }}</div>
                </div>
                <iconify-icon v-if="currentConfigTableId === table.id" icon="mdi:chevron-right" class="text-2xl text-black"></iconify-icon>
              </div>
            </div>

            <!-- Right: Column Config -->
            <div class="flex-1 overflow-y-auto custom-scrollbar p-6 bg-white relative">
              <div v-if="currentConfigTableId" class="animate-in fade-in">
                <div class="mb-4 border-b-4 border-black pb-2 flex justify-between items-end">
                  <div>
                    <h4 class="font-black text-xl uppercase">配置隐私列: {{ getTableName(currentConfigTableId) }}</h4>
                    <p class="text-xs font-bold text-gray-500">取消勾选以隐藏敏感字段。</p>
                  </div>
                  <div class="text-xs font-bold bg-neo-yellow px-2 py-1 border-2 border-black">
                    可见字段: {{ newBranchForm.columnConfig[currentConfigTableId]?.length || 0 }} / {{ getAllColumns(currentConfigTableId).length }}
                  </div>
                </div>

                <div class="flex gap-2 mb-4">
                  <button @click="selectAllColumns(currentConfigTableId)" class="px-2 py-1 text-xs border-2 border-black bg-gray-100 hover:bg-black hover:text-white font-bold transition-colors">全选</button>
                  <button @click="deselectAllColumns(currentConfigTableId)" class="px-2 py-1 text-xs border-2 border-black bg-gray-100 hover:bg-black hover:text-white font-bold transition-colors">清空</button>
                </div>

                <div class="grid grid-cols-2 gap-3">
                  <label v-for="col in getAllColumns(currentConfigTableId)" :key="col"
                         :class="['flex items-center gap-3 p-2 border-2 cursor-pointer select-none transition-all',
                                  isSensitiveColumn(col) ? 'bg-red-50 border-red-200 hover:border-red-500' : 'border-gray-200 hover:border-black hover:bg-neo-yellow/10']">
                    <div class="relative w-5 h-5">
                      <input type="checkbox" :checked="isColumnSelected(currentConfigTableId, col)" @change="toggleColumn(currentConfigTableId, col)"
                             class="peer appearance-none w-5 h-5 border-2 border-black bg-white checked:bg-black checked:border-black cursor-pointer">
                      <iconify-icon icon="mdi:check" class="absolute top-0 left-0 text-white pointer-events-none hidden peer-checked:block"></iconify-icon>
                    </div>
                    <div class="flex-1">
                      <span class="font-bold font-mono text-sm block" :class="isColumnSelected(currentConfigTableId, col) ? 'text-black' : 'text-gray-400'">{{ col }}</span>
                      <span v-if="isSensitiveColumn(col)" class="text-[10px] text-red-500 font-black uppercase">敏感</span>
                    </div>
                  </label>
                </div>
              </div>
              <div v-else class="flex flex-col items-center justify-center h-full text-gray-400">
                <div class="bg-gray-100 p-6 rounded-full border-4 border-gray-300 mb-4"><iconify-icon icon="mdi:table-cog" class="text-5xl"></iconify-icon></div>
                <p class="font-bold text-lg">请在左侧选择一张表</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="p-4 border-t-4 border-black bg-gray-50 flex justify-between">
          <button v-if="createStep === 2" @click="createStep = 1" class="btn-neo bg-white text-black">上一步</button>
          <div v-else></div>
          <button v-if="createStep === 1" @click="goToStep2" class="btn-neo bg-black text-white hover:bg-gray-800">下一步: 配置权限</button>
          <button v-if="createStep === 2" @click="confirmCreateBranch" class="btn-neo bg-neo-lime text-black flex items-center gap-2"><iconify-icon icon="mdi:check-bold"></iconify-icon> 创建并切换</button>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed, nextTick } from 'vue'

// ================= AI Assistant Logic (Scenario Driven) =================
const showAssistant = ref(false)
const chatInput = ref('')
const isAnalyzing = ref(false)
const chatContainer = ref(null)
const chatMessages = ref([
  { role: 'ai', content: '我是您的供应链数据分析助手。我能通过代码活跃度还原真实进度，并拦截异常规格变更。' }
])

function toggleAssistant() {
  showAssistant.value = !showAssistant.value
}

function quickAsk(query) {
  chatInput.value = query
  sendMessage()
}

function sendMessage() {
  const text = chatInput.value.trim()
  if (!text) return

  chatMessages.value.push({ role: 'user', content: text })
  chatInput.value = ''
  scrollToBottom()

  isAnalyzing.value = true

  // 模拟针对不同问题的场景化回复
  setTimeout(() => {
    isAnalyzing.value = false
    let reportHtml = ''

    // 场景 1: 进度黑盒与雪崩 (Progress Analysis)
    if (text.includes('进度') || text.includes('分析')) {
      reportHtml = `
        <div class="space-y-3">
          <div class="bg-black text-white p-2 font-mono text-xs mb-2">ALERT_ID: #RISK_BLOCKAGE</div>
          <div class="border-2 border-red-500 bg-red-50 p-2 font-black text-red-600 text-xs flex items-center gap-2">
             <iconify-icon icon="mdi:alert-decagram"></iconify-icon> 警告：检测到供应链级联阻塞
          </div>

          <p class="text-xs">通过分析底层代码提交频率(Commit Frequency)与周报对比：</p>

          <div class="border-2 border-black p-2 bg-gray-50">
             <div class="space-y-3">
               <div>
                 <div class="flex justify-between text-[10px] font-black uppercase mb-1">
                   <span>乙方1 (OS底层)</span>
                   <span class="text-red-600">虚报风险: 高</span>
                 </div>
                 <div class="flex h-3 border border-black">
                   <div class="bg-gray-300 w-[90%] flex items-center justify-center text-[8px] text-white">汇报90%</div>
                 </div>
                 <div class="flex h-3 border border-black mt-1 bg-white">
                   <div class="bg-neo-pink w-[40%]"></div> <!-- 真实 -->
                   <span class="text-[8px] ml-1">真实活跃度 40%</span>
                 </div>
               </div>

               <div>
                 <div class="flex justify-between text-[10px] font-black uppercase mb-1">
                   <span>乙方2 (智驾算法)</span>
                   <span class="text-neo-blue">状态: BLOCKED</span>
                 </div>
                 <div class="text-xs font-bold text-gray-500">因缺失 <span class="bg-black text-white px-1">Api_Gateway</span> 定义，过去 10 天代码提交量为 0。</div>
               </div>
             </div>
          </div>

          <div class="text-xs font-bold mt-2">
            建议：立即拉通三方会议，优先交付 OS 核心接口文档。
          </div>
        </div>
      `
    }
    // 场景 2: 异常变更拦截 (Requirements Fog)
    else if (text.includes('变更') || text.includes('规格')) {
      reportHtml = `
        <div class="space-y-3">
          <div class="bg-black text-white p-2 font-mono text-xs mb-2">SCAN_ID: #ANOMALY_V12</div>

          <div class="border-l-4 border-neo-pink pl-3 py-1">
            <h4 class="font-black text-sm uppercase">拦截到异常操作行为</h4>
            <p class="text-xs mt-1">提交人: 甲方_产品经理 <br> 时间: 10分钟前</p>
          </div>

          <ul class="list-disc list-inside space-y-1 text-xs font-bold bg-white border-2 border-black p-2">
            <li>变更幅度: <span class="text-red-500">42%</span> (大幅超出平均值 5%)</li>
            <li>缺失文档: 未检测到配套的《变更说明书》</li>
            <li>潜在影响: 涉及 24 个下游 API 字段类型修改。</li>
          </ul>

          <div class="flex gap-2">
             <button class="flex-1 py-1 bg-red-500 text-white font-black text-[10px] border-2 border-black">驳回变更</button>
             <button class="flex-1 py-1 bg-neo-yellow text-black font-black text-[10px] border-2 border-black">发起复核</button>
          </div>

          <p class="text-[10px] text-gray-400 mt-1 italic">AI 已自动通知乙方暂停基于 V12 的开发，避免无效工时。</p>
        </div>
      `
    }
    else {
      reportHtml = '<p>请尝试询问“分析供应链进度”或“检测异常变更”。</p>'
    }

    chatMessages.value.push({ role: 'ai', content: reportHtml })
    scrollToBottom()
  }, 1000)
}

function scrollToBottom() {
  nextTick(() => {
    if (chatContainer.value) {
      chatContainer.value.scrollTop = chatContainer.value.scrollHeight
    }
  })
}

// ================= 核心逻辑：创建分支与权限控制 =================
const showCreateBranchModal = ref(false)
const createStep = ref(1)
const newBranchForm = ref({ name: '', desc: '', selectedTableIds: [], columnConfig: {} })
const currentConfigTableId = ref(null)

function openCreateBranchModal() {
  showBranchMenu.value = false;
  // 重置表单，默认全选所有表的权限，方便用户做减法（Security by Design requires explicit removal here for UX, or explicit add for strictness. Let's do explicit removal for demo flow）
  newBranchForm.value = { name: '', desc: '', selectedTableIds: [], columnConfig: {} };
  createStep.value = 1;
  showCreateBranchModal.value = true;
}
function closeCreateBranchModal() { showCreateBranchModal.value = false }
function goToStep2() { if (!newBranchForm.value.name) return alert('请输入分支名称'); createStep.value = 2; }
function toggleTableSelection(id) {
  const idx = newBranchForm.value.selectedTableIds.indexOf(id)
  if (idx > -1) {
    newBranchForm.value.selectedTableIds.splice(idx, 1);
    delete newBranchForm.value.columnConfig[id];
    if (currentConfigTableId.value === id) currentConfigTableId.value = null
  } else {
    newBranchForm.value.selectedTableIds.push(id);
    // 默认选中所有列
    newBranchForm.value.columnConfig[id] = [...tableMetadata[id].headers];
    currentConfigTableId.value = id;
  }
}
function isColumnSelected(tid, col) { return newBranchForm.value.columnConfig[tid]?.includes(col) }
function toggleColumn(tid, col) {
  const c = newBranchForm.value.columnConfig[tid]; const i = c.indexOf(col); i > -1 ? c.splice(i, 1) : c.push(col);
}
function selectAllColumns(tid) { newBranchForm.value.columnConfig[tid] = [...tableMetadata[tid].headers] }
function deselectAllColumns(tid) { newBranchForm.value.columnConfig[tid] = [] }
function isSensitiveColumn(col) { return ['采购成本(¥)', '目标价(¥)', '底层私钥', '真实代码活跃度'].includes(col) }

function confirmCreateBranch() {
  if (newBranchForm.value.selectedTableIds.length === 0) return alert('请至少选择一张表');
  const name = newBranchForm.value.name;
  // 1. 创建新分支对象
  currentRepo.value.branches.push({ name, desc: newBranchForm.value.desc || '自定义安全视图' });
  // 2. 保存权限配置
  branchColumnPermissions.value[name] = JSON.parse(JSON.stringify(newBranchForm.value.columnConfig));
  // 3. 关闭弹窗并切换
  closeCreateBranchModal();
  switchBranch(name);
}

// ================= 原有逻辑适配 =================
const currentRepoId = ref(1)
const currentBranch = ref('主分支')
const currentTab = ref('code')
const showBranchMenu = ref(false)
const selectedTable = ref(null)
const selectedCommit = ref(null)
const selectedChangeItem = ref(null)

// 权限配置：列级安全 (Privacy Scenario) - 默认数据
const branchColumnPermissions = ref({
  '乙方1_OS团队': {
    1: ['接口ID', '接口名称', '参数定义', '状态', '最后更新'], // 接口表：可见技术细节
    2: ['部件名称', '规格参数', '接口类型'], // 硬件表：不可见成本
    3: ['模块', '负责人', '汇报进度'] // 进度表：不可见真实活跃度
  },
  '乙方2_智驾团队': {
    1: ['接口ID', '接口名称', '参数定义', '状态'], // 接口表：只读
    2: ['部件名称', '规格参数'], // 硬件表：不可见成本
    3: ['模块', '负责人', '汇报进度']
  }
})

// Data
const tabs = [
  { id: 'code', name: '数据资产/代码', icon: 'mdi:code-braces' },
  { id: 'readme', name: '项目看板', icon: 'mdi:view-dashboard' },
  { id: 'history', name: '协同日志', icon: 'mdi:history', count: 99 },
]

const repositories = ref([
  { id: 1, name: '未来座舱_旗舰项目', owner: '整车研发部', desc: '代号X-2025：下一代智能座舱系统。', isPrivate: true, status: 'online', lastUpdate: '刚刚', branches: [
      { name: '主分支', desc: '甲方 (Owner)' },
      { name: '乙方1_OS团队', desc: 'Tier 1 供应商' },
      { name: '乙方2_智驾团队', desc: 'Tier 2 供应商' }
    ]}
])

// 元数据定义 (含敏感字段) - 甲方(主分支)可见所有列
const tableMetadata = {
  1: { id: 1, headers: ['接口ID', '接口名称', '参数定义', '状态', '底层私钥', '最后更新'] },
  2: { id: 2, headers: ['部件名称', '规格参数', '接口类型', '采购成本(¥)', '目标价(¥)', '供应商'] },
  3: { id: 3, headers: ['模块', '负责人', '汇报进度', '真实代码活跃度', '最后提交'] }
}

const allTables = ref([
  { id: 1, repoId: 1, name: '系统接口定义', techName: 't_api_gateway', desc: 'OS层与应用层交互契约', lastUpdate: '10分钟前' },
  { id: 2, repoId: 1, name: '整车硬件规格', techName: 't_hard_spec', desc: '【机密】BOM成本与规格', lastUpdate: '刚刚' },
  { id: 3, repoId: 1, name: '项目进度追踪', techName: 't_proj_track', desc: '周报 vs 代码提交监控', lastUpdate: '1小时前' },
])

const mockTableData = {
  1: { rows: [
      { '接口ID': 'API-001', '接口名称': 'Get_LiDAR_Data', '参数定义': 'void*', '状态': 'Delayed', '底层私钥': '******', '最后更新': '2025-01-01' },
      { '接口ID': 'API-002', '接口名称': 'Set_Cabin_Temp', '参数定义': 'int temp', '状态': 'Active', '底层私钥': '******', '最后更新': '2025-01-10' },
      { '接口ID': 'API-009', '接口名称': 'Autonomous_Handover', '参数定义': 'pending', '状态': 'Blocked', '底层私钥': '******', '最后更新': '---' }
    ] },
  2: { rows: [
      { '部件名称': '座舱芯片', '规格参数': '5nm, 12 Core', '接口类型': 'PCIE', '采购成本(¥)': '2500', '目标价(¥)': '2000', '供应商': 'Qualcomm' },
      { '部件名称': '激光雷达', '规格参数': '128线', '接口类型': 'Ethernet', '采购成本(¥)': '8000', '目标价(¥)': '6000', '供应商': 'Hesai' }
    ] },
  3: { rows: [
      { '模块': 'OS底层驱动', '负责人': '乙方1_张工', '汇报进度': '90%', '真实代码活跃度': 'Low (40%)', '最后提交': '5天前' },
      { '模块': '智驾算法', '负责人': '乙方2_李工', '汇报进度': '10%', '真实代码活跃度': 'Zero (Blocked)', '最后提交': '10天前' }
    ] }
}

// 协同历史 (Storytelling)
const commits = [
  {
    hash: 'c9a2b1', message: 'Update: 上传硬件规格 V12 (无备注)', author: '甲方_PM', time: '10分钟前', branch: '主分支', date: '今天',
    changes: [
      { id: 101, type: 'data_update', table: '整车硬件规格', summary: '大规模修改参数，未关联变更单', reason: '未知 (AI标记异常)', tags: ['Risk', 'Unverified'], diffs: [{ before: 'Lidar_128_Lines', after: 'Lidar_Solid_State' }] }
    ]
  },
  {
    hash: '7f3e2d', message: 'Report: 更新周报进度', author: '乙方1_PM', time: '2小时前', branch: '乙方1_OS团队', date: '今天',
    changes: [ { id: 201, type: 'data_update', table: '项目进度追踪', summary: '更新OS模块进度至90%', reason: '周会汇报', tags: ['Report'], diffs: [{ before: '85%', after: '90%' }] } ]
  },
  {
    hash: '1a2b3c', message: 'Fix: 接口文档缺失，无法开发', author: '乙方2_Dev', time: '昨天', branch: '乙方2_智驾团队', date: '昨天',
    changes: [ { id: 301, type: 'schema_add', table: '系统接口定义', summary: '请求 API-009 定义', reason: '开发阻塞', tags: ['Blocker'], diffs: [{ before: 'NULL', after: 'Request definition' }] } ]
  }
]

// Computed & Helpers
const currentRepo = computed(() => repositories.value.find(r => r.id === currentRepoId.value) || repositories.value[0])

const filteredTables = computed(() => {
  if (currentBranch.value === '主分支') return allTables.value
  const perms = branchColumnPermissions.value[currentBranch.value]
  if (!perms) return [] // 如果没有配置权限，默认可能不可见，或者显示空
  // 简单逻辑：只要在权限配置里有key，就显示该表
  const allowedTableIds = Object.keys(perms).map(Number)
  return allTables.value.filter(t => allowedTableIds.includes(t.id))
})

const groupedCommits = computed(() => {
  const groups = {}
  commits.forEach(c => { if (!groups[c.date]) groups[c.date] = []; groups[c.date].push(c) })
  return groups
})

const latestCommit = computed(() => commits[0])

function switchRepo(id) { currentRepoId.value = id; switchBranch('主分支'); }
function switchBranch(branchName) { currentBranch.value = branchName; showBranchMenu.value = false; resetViews(); }
function switchTab(id) { currentTab.value = id; resetViews(); }
function resetViews() { selectedTable.value = null; selectedCommit.value = null; }
function openTable(table) { selectedTable.value = table }
function viewCommitDetail(commit) { selectedCommit.value = commit }
function openChangeDetail(change) { selectedChangeItem.value = change }
function getTableName(id) { return allTables.value.find(t => t.id === id)?.name }
function getAllColumns(id) { return tableMetadata[id].headers }

function getMockData(tableId) {
  const headers = getMockHeaders(tableId)
  return (mockTableData[tableId]?.rows || []).map(row => {
    const r = {}; headers.forEach(h => r[h] = row[h]); return r;
  })
}
function getMockHeaders(tableId) {
  // 如果是主分支，或者在创建分支的过程中（通常是甲方操作），显示所有列
  if (currentBranch.value === '主分支') return tableMetadata[tableId].headers
  const perms = branchColumnPermissions.value[currentBranch.value]
  return (perms && perms[tableId]) ? perms[tableId] : tableMetadata[tableId].headers
}
function hasColumnFilter(tableId) {
  if (currentBranch.value === '主分支') return false
  return getMockHeaders(tableId).length < tableMetadata[tableId].headers.length
}
function getBranchColor(b) { return b === '主分支' ? 'bg-black text-white' : 'bg-neo-pink text-white' }
function getChangeTypeStyle(t) {
  if (t === 'schema_add') return { bg: 'bg-neo-pink text-white', icon: 'mdi:alert' }
  if (t === 'data_update') return { bg: 'bg-neo-blue text-white', icon: 'mdi:file-document-edit' }
  return { bg: 'bg-neo-lime text-black', icon: 'mdi:table-plus' }
}
function getChangeTypeLabel(t) {
  if (t === 'schema_add') return '需求/阻塞'; if (t === 'data_update') return '数据变更'; return '新建';
}
</script>

<style scoped>
.bg-dots { background-image: radial-gradient(#000 1px, transparent 1px); background-size: 20px 20px; background-color: #fdfbf7; }
.btn-neo { @apply px-4 py-2 border-2 border-black font-black uppercase transition-all shadow-neo-sm hover:-translate-y-0.5 hover:shadow-neo active:translate-x-0.5 active:translate-y-0.5 active:shadow-none; }
.custom-scrollbar::-webkit-scrollbar { width: 10px; height: 10px; }
.custom-scrollbar::-webkit-scrollbar-track { background: #fdfbf7; border-left: 2px solid black; }
.custom-scrollbar::-webkit-scrollbar-thumb { background: #ccff00; border: 2px solid black; }
.custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #ff00cc; }
.scale-fade-enter-active, .scale-fade-leave-active { transition: all 0.2s ease; }
.scale-fade-enter-from, .scale-fade-leave-to { transform: scale(0.95); opacity: 0; }
.slide-right-enter-active, .slide-right-leave-active { transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
.slide-right-enter-from, .slide-right-leave-to { transform: translateX(100%); }
</style>