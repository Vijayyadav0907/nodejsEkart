import mongoose from "mongoose";
import Address from "../models/AddressModel.js";

const fields = ["label", "fullName", "phoneNo", "address", "city", "zipCode"];
const validId = (id) => mongoose.Types.ObjectId.isValid(id);

export const getAddresses = async (req, res) => {
    try { return res.status(200).json({ success: true, addresses: await Address.find({ userId: req.id }).sort({ isDefault: -1, createdAt: -1 }) }); }
    catch (error) { return res.status(500).json({ success: false, message: error.message }); }
};

export const getAllAddresses = async (_, res) => {
    try { return res.status(200).json({ success: true, addresses: await Address.find().populate("userId", "firstName lastName email phoneNo").sort({ createdAt: -1 }) }); }
    catch (error) { return res.status(500).json({ success: false, message: error.message }); }
};

export const addAddress = async (req, res) => {
    try {
        const values = Object.fromEntries(fields.map((field) => [field, String(req.body[field] || "").trim()]));
        if (Object.values(values).some((value) => !value)) return res.status(400).json({ success: false, message: "All address fields are required" });
        const existing = await Address.exists({ userId: req.id });
        const address = await Address.create({ ...values, userId: req.id, isDefault: !existing || Boolean(req.body.isDefault) });
        if (address.isDefault) await Address.updateMany({ userId: req.id, _id: { $ne: address._id } }, { $set: { isDefault: false } });
        return res.status(201).json({ success: true, message: "Address saved", address });
    } catch (error) { return res.status(500).json({ success: false, message: error.message }); }
};

export const updateAddress = async (req, res) => {
    try {
        if (!validId(req.params.addressId)) return res.status(400).json({ success: false, message: "Invalid address id" });
        const updates = Object.fromEntries(fields.filter((field) => req.body[field] !== undefined).map((field) => [field, String(req.body[field]).trim()]));
        const address = await Address.findOneAndUpdate({ _id: req.params.addressId, userId: req.id }, updates, { new: true, runValidators: true });
        if (!address) return res.status(404).json({ success: false, message: "Address not found" });
        if (req.body.isDefault) await Address.updateMany({ userId: req.id, _id: { $ne: address._id } }, { $set: { isDefault: false } });
        return res.status(200).json({ success: true, message: "Address updated", address });
    } catch (error) { return res.status(500).json({ success: false, message: error.message }); }
};

export const deleteAddress = async (req, res) => {
    try {
        const address = await Address.findOneAndDelete({ _id: req.params.addressId, userId: req.id });
        if (!address) return res.status(404).json({ success: false, message: "Address not found" });
        if (address.isDefault) { const next = await Address.findOne({ userId: req.id }).sort({ createdAt: -1 }); if (next) await Address.findByIdAndUpdate(next._id, { isDefault: true }); }
        return res.status(200).json({ success: true, message: "Address deleted" });
    } catch (error) { return res.status(500).json({ success: false, message: error.message }); }
};
