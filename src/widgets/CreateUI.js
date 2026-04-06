import React, { useEffect, useState } from "react";
import { Input } from "antd";

function CreateUICom({ _items, getValue, inputData }) {
  const [errors, set_errors] = useState({});
  const [groupedData, setGroupedData] = useState([]);
  const [input_Values, set_Input_Values] = useState({});

  // show all Machinary inputs Items
  useEffect(() => {
    if (_items?.fields_name) {
      const input_Data = _items.fields_name
        .split(",")
        .map((value) => value.trim());
      const dataGroups = [];
      for (let i = 0; i < input_Data.length; i += 2) {
        dataGroups.push(input_Data.slice(i, i + 2));
      }
      setGroupedData(dataGroups);
    }
  }, [_items]);

  // View all input Details
  useEffect(() => {
    if (inputData) {
      const parsedData = JSON.parse(inputData);
      const mergedObject = Object.values(parsedData).reduce((acc, curr) => {
        for (const [key, value] of Object.entries(curr)) {
          acc[key] = value;
        }
        return acc;
      }, {});
      // console.log("mergedObject ******", mergedObject);
      set_Input_Values(mergedObject);
    }
  }, [inputData]);

  useEffect(() => {
    if (_items?.status) {
      const obj = {};
      const keyName = _items.machinary_name;
      obj[keyName] = input_Values;
      // console.log("obj obj ******", obj);
      getValue(obj);
    }
  }, [_items]);

  const handleInputChange = (field, value) => {
    set_Input_Values((prevValues) => ({
      ...prevValues,
      [field]: value,
    }));
  };

  return (
    <>
      {_items?.status && (
        <>
          <h3>{_items?.machinary_name}</h3>
          <div>
            {groupedData.map((group, index) => {
              return (
                <div className="row" key={index}>
                  {group.map((field, idx) => {
                    return (
                      <div className="col-6" key={idx}>
                        <div className="input-box">
                          <label>
                            {field} <i style={{ color: "red" }}>*</i>
                          </label>
                          <Input
                            placeholder={field}
                            value={input_Values[field] || ""}
                            onChange={(e) =>
                              handleInputChange(field, e.target.value)
                            }
                          />
                          {errors?.[field] && (
                            <span style={{ color: "red" }}>
                              {errors?.[field]}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </>
      )}
    </>
  );
}

export default CreateUICom;
