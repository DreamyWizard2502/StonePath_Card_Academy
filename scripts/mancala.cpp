// Solves mancala (Kalah, six pits of four stones) and writes the opening book of the impossible rival.
//
//   g++ -O3 -march=native -pthread -o /tmp/mancala scripts/mancala.cpp
//   /tmp/mancala > src/sets/stones/openings.txt
//
// Needs about 4 GB of memory. perfect.js reads the book with the same walk and plays the rest itself.
// Everything here follows the rules in stones.js; tests/rules/mancala.test.js compares the two.
#include <algorithm>
#include <array>
#include <atomic>
#include <chrono>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <thread>
#include <unordered_map>
#include <unordered_set>
#include <vector>
using namespace std;
typedef uint64_t u64;
typedef int8_t i8;

// The pits of the side to move come first. A position is worth the stones that side still wins more.
typedef array<uint8_t, 12> Pos;
struct Hash {
  size_t operator()(const Pos &a) const {
    u64 x;
    uint32_t y;
    memcpy(&x, a.data(), 8);
    memcpy(&y, a.data() + 8, 4);
    x ^= (u64)y * 0x9E3779B97F4A7C15ull;
    x = (x ^ (x >> 32)) * 0xD6E8FEB86659FD93ull;
    x = (x ^ (x >> 32)) * 0xD6E8FEB86659FD93ull;
    x += (u64)y << 17;
    x = (x ^ (x >> 29)) * 0xBF58476D1CE4E5B9ull;
    return x ^ (x >> 32);
  }
};
static int side(const Pos &a, int from) {
  return a[from] + a[from + 1] + a[from + 2] + a[from + 3] + a[from + 4] + a[from + 5];
}
static int stones(const Pos &a) { return side(a, 0) + side(a, 6); }
static bool over(const Pos &a) { return !side(a, 0) || !side(a, 6); }
// Play pit i. Returns whether the same side goes again; q is seen by whoever moves next.
static bool sow(const Pos &a, int i, Pos &q, int &won) {
  uint8_t b[13];
  for (int k = 0; k < 6; k++) b[k] = a[k], b[7 + k] = a[6 + k];
  b[6] = 0;
  int left = b[i], at = i;
  b[i] = 0;
  while (left--) b[at = at == 12 ? 0 : at + 1]++;
  if (at < 6 && b[at] == 1 && b[12 - at]) {
    b[6] += 1 + b[12 - at];
    b[at] = b[12 - at] = 0;
  }
  won = b[6];
  const int mine = at == 6 ? 0 : 7;
  for (int k = 0; k < 6; k++) q[k] = b[mine + k], q[6 + k] = b[7 - mine + k];
  return at == 6;
}

// --- Every ending with up to ENDINGS stones. The browser has room for the first SMALL of them.
const int ENDINGS = 21, SMALL = 14;
const i8 UNKNOWN = -128;
static u64 ways[48][14];
static vector<i8> endings;
static u64 firstOf(int n) { return ways[n + 11][12]; }
static u64 numberOf(const Pos &a, int n) {
  u64 r = firstOf(n);
  for (int k = 0, s = 0; k < 11; k++) s += a[k], r += ways[s + k][k + 1];
  return r;
}
static Pos positionOf(u64 r, int n) {
  Pos a;
  r -= firstOf(n);
  int high = n;
  for (int k = 10; k >= 0; k--) {
    int s = high;
    while (ways[s + k][k + 1] > r) s--;
    r -= ways[s + k][k + 1];
    a[k + 1] = high - s;
    high = s;
  }
  a[0] = high;
  return a;
}
static int ending(const Pos &a, int n) {
  i8 *place = &endings[numberOf(a, n)], known = __atomic_load_n(place, __ATOMIC_RELAXED);
  if (known != UNKNOWN) return known;
  const int mine = side(a, 0);
  int best = -99;
  if (!mine) best = -n;
  else if (mine == n) best = n;
  else
    for (int i = 5; i >= 0; i--)
      if (a[i]) {
        Pos q;
        int won;
        const bool again = sow(a, i, q, won);
        const int v = ending(q, n - won);
        best = max(best, won + (again ? v : -v));
      }
  __atomic_store_n(place, (i8)best, __ATOMIC_RELAXED);
  return best;
}
template <class F> static void parallel(size_t count, size_t step, F work) {
  atomic<size_t> next{0};
  vector<thread> team;
  for (unsigned k = 0; k < max(1u, thread::hardware_concurrency()); k++)
    team.emplace_back([&, k] {
      for (size_t from; (from = next.fetch_add(step)) < count;)
        for (size_t j = from; j < min(from + step, count); j++) work(j, k);
    });
  for (auto &t : team) t.join();
}

// --- Alpha-beta search, deeper and deeper, with a memory that several threads may share.
struct Entry { atomic<u64> key, facts; };
struct Memory {
  Entry *e;
  u64 mask;
  Memory(int bits) : e((Entry *)calloc(1ull << bits, sizeof(Entry))), mask((1ull << bits) - 1) {}
  void clear() { memset((void *)e, 0, (mask + 1) * sizeof(Entry)); }
};
const int DONE = 255;
struct Search {
  Memory &memory;
  int known;     // look up endings with this many stones
  u64 limit = 0; // give up after this many positions
  u64 nodes = 0;
  // sure: the answer does not depend on where the search stopped
  int value(const Pos &a, int n, int low, int high, int depth, bool &sure) {
    sure = true;
    if (n <= known) return endings[numberOf(a, n)];
    const int mine = side(a, 0);
    if (!mine) return -n;
    if (mine == n || n <= low) return n;
    if (-n >= high) return -n;
    nodes++;
    if (limit && nodes > limit) return sure = false, 0;
    const u64 h = Hash()(a);
    Entry &e = memory.e[h & memory.mask];
    const u64 f = e.facts.load(memory_order_relaxed);
    int least = -n, most = n, far = -1, first = -1;
    if ((e.key.load(memory_order_relaxed) ^ f) == h) {
      const int l = (i8)f, u = (i8)(f >> 8);
      far = f >> 16 & 255;
      first = f >> 24 & 7;
      if (far >= depth) {
        sure = far == DONE;
        if (l >= high || l == u) return l;
        if (u <= low) return u;
        if (far == DONE) least = l, most = u, low = max(low, l), high = min(high, u);
      }
    }
    if (depth <= 0) return sure = false, (mine + mine - n) / 4;
    int order[6], mark[6], won[6], count = 0;
    bool again[6];
    Pos q[6];
    for (int i = 0; i < 6; i++)
      if (a[i]) {
        again[i] = sow(a, i, q[i], won[i]);
        const int m = i == first ? 1000 : again[i] ? 100 + i : won[i] * 8 + 6 - i;
        int k = count++;
        for (; k && mark[k - 1] < m; k--) mark[k] = mark[k - 1], order[k] = order[k - 1];
        mark[k] = m;
        order[k] = i;
      }
    const int floor = low;
    int best = -99, top = order[0];
    bool all = true;
    for (int k = 0; k < count; k++) {
      const int i = order[k], from = max(low, best) - won[i], to = high - won[i];
      bool r;
      auto ask = [&](int from, int to) {
        return again[i] ? value(q[i], n - won[i], from, to, depth - 1, r)
                        : -value(q[i], n - won[i], -to, -from, depth - 1, r);
      };
      int v;
      if (k && to - from > 1) {
        v = ask(from, from + 1);
        if (v > from && v < to) v = ask(from, to);
      } else v = ask(from, to);
      if (limit && nodes > limit) return sure = false, 0;
      v += won[i];
      if (v > best) best = v, top = i;
      if (best >= high) { all = r; break; }
      all = all && r;
    }
    sure = all;
    const int now = all ? DONE : depth;
    if (now != DONE && far == DONE) return best;
    if (best >= high) least = max(least, best);
    else if (best <= floor) most = min(most, best);
    else least = most = best;
    const u64 w = (uint8_t)least | (u64)(uint8_t)most << 8 | (u64)now << 16 | (u64)top << 24;
    e.facts.store(w, memory_order_relaxed);
    e.key.store(w ^ h, memory_order_relaxed);
    return best;
  }
  int exact(const Pos &a) {
    const int n = stones(a);
    for (int depth = 8;; depth += 4) {
      bool sure;
      const int v = value(a, n, -n - 1, n + 1, depth, sure);
      if (sure) return v;
    }
  }
};

// --- Would the search in perfect.js need too long for this one? It counts the same way.
const u64 PATIENCE = 3000000;
static bool hard(Search &s, const Pos &a) {
  const int n = stones(a);
  s.nodes = 0;
  s.limit = PATIENCE;
  for (int depth = 6;; depth += 2) {
    bool sure;
    s.value(a, n, -n - 1, n + 1, depth, sure);
    if (s.nodes > PATIENCE) return true;
    if (sure) return false;
  }
}
// The best pit. Among equals, the one after which a careless answer costs the player most.
static int answer(Search &s, const Pos &a) {
  Pos q[6];
  int worth[6], best = -99, pit = -1;
  bool again[6];
  double traps = -1;
  for (int i = 0; i < 6; i++) {
    worth[i] = -99;
    if (!a[i]) continue;
    int won;
    again[i] = sow(a, i, q[i], won);
    const int v = s.exact(q[i]);
    worth[i] = won + (again[i] ? v : -v);
    best = max(best, worth[i]);
  }
  for (int i = 0; i < 6; i++) {
    if (worth[i] != best || !a[i]) continue;
    double score = again[i] ? 3 : 0;
    if (!again[i] && !over(q[i])) {
      vector<int> w;
      for (int j = 0; j < 6; j++)
        if (q[i][j]) {
          Pos z;
          int won;
          const bool same = sow(q[i], j, z, won);
          const int v = s.exact(z);
          w.push_back(won + (same ? v : -v));
        }
      const int top = *max_element(w.begin(), w.end());
      for (int v : w) score += min(top - v, 12);
      score /= w.size();
    }
    if (score > traps) traps = score, pit = i;
  }
  return pit;
}

// --- The walk. Round by round: everything the player can do, then the rival's answer.
typedef unordered_map<Pos, int, Hash> Book;
struct Gather {
  const Book &book;
  unordered_set<Pos, Hash> seen, met;
  vector<Pos> found;
  void visit(const Pos &a) {
    if (!seen.insert(a).second) return;
    for (int i = 0; i < 6; i++)
      if (a[i]) {
        Pos q;
        int won;
        const bool again = sow(a, i, q, won);
        if (over(q)) continue;
        if (again) visit(q);
        else if (met.insert(q).second && !book.count(q)) found.push_back(q);
      }
  }
};
int main() {
  const auto begin = chrono::steady_clock::now();
  auto seconds = [&] { return chrono::duration<double>(chrono::steady_clock::now() - begin).count(); };
  for (int n = 0; n < 48; n++)
    for (int k = 0; k < 14; k++)
      ways[n][k] = !k ? 1 : n ? ways[n - 1][k - 1] + ways[n - 1][k] : 0;
  endings.assign(firstOf(ENDINGS + 1), UNKNOWN);
  for (int n = 0; n <= ENDINGS; n++)
    parallel(firstOf(n + 1) - firstOf(n), 4096, [&](size_t r, int) { ending(positionOf(firstOf(n) + r, n), n); });
  fprintf(stderr, "endings ready, %.0f s\n", seconds());
  Memory shared(27);
  vector<Memory> small;
  for (unsigned k = 0; k < max(1u, thread::hardware_concurrency()); k++) small.emplace_back(20);
  Pos start;
  start.fill(4);
  Book book;
  vector<Pos> front{start};
  {
    Gather g{book, {}, {}, {}};
    g.visit(start);
    front.insert(front.end(), g.found.begin(), g.found.end());
  }
  for (int round = 1; front.size(); round++) {
    // Work out the answers side by side, then write them down in the order of the walk.
    vector<vector<pair<Pos, int>>> turns(front.size());
    parallel(front.size(), 1, [&](size_t k, int team) {
      Search s{shared, ENDINGS}, phone{small[team], SMALL};
      for (Pos a = front[k];;) {
        // The first rounds are always in the book, so the worker has time to get ready.
        if (round > 4) small[team].clear();
        const auto written = book.find(a);
        const int pit = written != book.end()           ? written->second
                        : round > 4 && !hard(phone, a) ? -1
                                                       : answer(s, a);
        turns[k].push_back({a, pit});
        int won;
        Pos q;
        if (pit < 0 || !sow(a, pit, q, won) || over(q)) break;
        a = q;
      }
    });
    Gather g{book, {}, {}, {}};
    vector<Pos> after;
    size_t moves = 0;
    for (auto &turn : turns)
      for (auto &[a, pit] : turn) {
        if (book.emplace(a, pit).second) putchar(pit < 0 ? '-' : '0' + pit), moves += pit >= 0;
        Pos q;
        int won;
        if (pit >= 0 && !sow(a, pit, q, won) && !over(q)) after.push_back(q);
      }
    for (auto &a : after) g.visit(a);
    fprintf(stderr, "round %d: %zu turns, %zu moves, %.0f s\n", round, front.size(), moves, seconds());
    fflush(stdout);
    front = g.found;
  }
  putchar('\n');
}
