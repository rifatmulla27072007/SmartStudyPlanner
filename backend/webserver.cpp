
#include "httplib.h"
#include "algorithms.h"
#include <iostream>
#include <sstream>
#include <vector>
#include <string>
using namespace std;

vector<int> parseValues(string input) {
    vector<int> values;
    stringstream ss(input);
    string item;

    while (getline(ss, item, ',')) {
        try {
            values.push_back(stoi(item));
        }
        catch (...) {
            return {};
        }
    }
    return values;
}

int main() {
    httplib::Server server;

    // MERGE SORT API
    server.Get("/api/merge-sort", [](const httplib::Request& req, httplib::Response& res) {
        if (!req.has_param("values")) {
            res.status = 400;
            res.set_content("{\"error\":\"Missing values\"}", "application/json");
            return;
        }

        vector<int> a = parseValues(req.get_param_value("values"));
        if (a.empty()) {
            res.status = 400;
            res.set_content("{\"error\":\"Invalid values\"}", "application/json");
            return;
        }

        mergeSort(a, 0, (int)a.size() - 1);

        string output = "{\"result\":[";
        for (int i = 0; i < a.size(); i++) {
            if (i) output += ",";
            output += to_string(a[i]);
        }
        output += "]}";

        res.set_content(output, "application/json");
    });

    // GREEDY API
    server.Get("/api/greedy", [](const httplib::Request& req, httplib::Response& res) {
        if (!req.has_param("durations") || !req.has_param("limit")) {
            res.status = 400;
            res.set_content("{\"error\":\"Missing parameters\"}", "application/json");
            return;
        }

        vector<int> d = parseValues(req.get_param_value("durations"));
        int limit = stoi(req.get_param_value("limit"));
        vector<int> result = greedySelect(d, limit);

        string output = "{\"selected\":[";
        for (int i = 0; i < result.size(); i++) {
            if (i) output += ",";
            output += to_string(result[i]);
        }
        output += "],\"count\":" + to_string(result.size()) + "}";

        res.set_content(output, "application/json");
    });

    // DYNAMIC PROGRAMMING API
    server.Get("/api/knapsack", [](const httplib::Request& req, httplib::Response& res) {
        if (!req.has_param("times") || !req.has_param("values") || !req.has_param("capacity")) {
            res.status = 400;
            res.set_content("{\"error\":\"Missing parameters\"}", "application/json");
            return;
        }

        vector<int> t = parseValues(req.get_param_value("times"));
        vector<int> v = parseValues(req.get_param_value("values"));

        if (t.empty() || t.size() != v.size()) {
            res.status = 400;
            res.set_content("{\"error\":\"Invalid task data\"}", "application/json");
            return;
        }

        int capacity = stoi(req.get_param_value("capacity"));
        int result = knapsack(t, v, capacity);

        res.set_content("{\"maximumValue\":" + to_string(result) + "}", "application/json");
    });

    // BACKTRACKING API
    server.Get("/api/backtracking", [](const httplib::Request& req, httplib::Response& res) {
        if (!req.has_param("durations") || !req.has_param("limit")) {
            res.status = 400;
            res.set_content("{\"error\":\"Missing parameters\"}", "application/json");
            return;
        }

        vector<int> durations = parseValues(req.get_param_value("durations"));
        int limit = stoi(req.get_param_value("limit"));

        if (durations.empty() || limit < 0) {
            res.status = 400;
            res.set_content("{\"error\":\"Invalid input\"}", "application/json");
            return;
        }

        ostringstream captured;
        streambuf* oldBuffer = cout.rdbuf(captured.rdbuf());

        generateSchedules(durations, limit);

        cout.rdbuf(oldBuffer);

        string output = "{\"schedules\":\"";
        string result = captured.str();

        for (char c : result) {
            if (c == '\n') output += "\\n";
            else if (c == '"') output += "\\\"";
            else if (c == '\\') output += "\\\\";
            else output += c;
        }

        output += "\"}";
        res.set_content(output, "application/json");
    });

    // PRIORITY QUEUE / HEAP API
    server.Get("/api/priority-queue", [](const httplib::Request& req, httplib::Response& res) {
        if (!req.has_param("priorities")) {
            res.status = 400;
            res.set_content("{\"error\":\"Missing priorities\"}", "application/json");
            return;
        }

        vector<int> priorities = parseValues(req.get_param_value("priorities"));

        if (priorities.empty()) {
            res.status = 400;
            res.set_content("{\"error\":\"Invalid priorities\"}", "application/json");
            return;
        }

        vector<int> result = priorityQueueOrder(priorities);

        string output = "{\"priorityOrder\":[";
        for (int i = 0; i < result.size(); i++) {
            if (i) output += ",";
            output += to_string(result[i]);
        }
        output += "]}";

        res.set_content(output, "application/json");
    });

    cout << "StudyFlow server running at http://localhost:8080\n";

    server.set_mount_point("/", "../frontend");
    server.listen("localhost", 8080);

    return 0;
}
