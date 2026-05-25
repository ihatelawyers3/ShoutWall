// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract ShoutWall {
    struct Shout {
        address shouter;
        string message;
        string color;
        uint256 likes;
        uint256 createdAt;
    }

    Shout[] public shouts;
    mapping(uint256 => mapping(address => bool)) public hasLiked;

    function shout(string calldata message, string calldata color) external returns (uint256) {
        require(bytes(message).length > 0 && bytes(message).length <= 280, "Invalid length");
        uint256 id = shouts.length;
        shouts.push(Shout(msg.sender, message, color, 0, block.timestamp));
        return id;
    }

    function like(uint256 id) external {
        require(!hasLiked[id][msg.sender], "Already liked");
        hasLiked[id][msg.sender] = true;
        shouts[id].likes++;
    }

    function getRecent(uint256 count) external view returns (Shout[] memory) {
        uint256 total = shouts.length;
        uint256 n = count > total ? total : count;
        Shout[] memory result = new Shout[](n);
        for (uint256 i = 0; i < n; i++) result[i] = shouts[total - 1 - i];
        return result;
    }

    function getShout(uint256 id) external view returns (Shout memory) { return shouts[id]; }
    function totalShouts() external view returns (uint256) { return shouts.length; }
}
